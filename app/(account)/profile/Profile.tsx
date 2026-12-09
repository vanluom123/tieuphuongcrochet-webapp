'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import dynamic from 'next/dynamic'
import Image from 'next/image'
import { useRouter } from 'next/navigation'

import { CameraOutlined, LeftOutlined, StarFilled, UserOutlined } from '@ant-design/icons'
import { Button, Flex, Skeleton, Tabs, Tag } from 'antd'
import { useSession } from 'next-auth/react'
import { useTranslations } from 'next-intl'

import PremiumCrown from '@/app/components/features/premium/PremiumCrown'
import Collections from '@/app/components/features/profile/Collections'
import UserInfo from '@/app/components/features/profile/UserInfo'
import SingleUpload from '@/app/components/ui/file-upload/SingleUpload'
import { GENDER, USER_ROLES } from '@/app/lib/constants'
import { notification } from '@/app/lib/notify'
import { loadUserInfo, updateUserProfile } from '@/app/lib/services/profileService'
import defaultBackground from '@/public/default-background.jpg'
import defaultUser from '@/public/default-user.png'

import type { User } from '@/app/lib/types'
import type { TabsProps } from 'antd'

import styles from './Profile.module.scss'

const FreePatterns = dynamic(() => import('@/app/components/features/profile/FreePatterns'), {
  ssr: false,
})
const LikedPatterns = dynamic(() => import('@/app/components/features/profile/LikedPatterns'), {
  ssr: false,
})
const ChangePassword = dynamic(() => import('@/app/components/features/profile/ChangePassword'), {
  ssr: false,
})

interface ProfileDetailProps {
  params: {
    slug: string
  }
}

const ProfileDetail = ({ params }: ProfileDetailProps) => {
  const [uploading, setUploading] = useState({
    avatar: false,
    cover: false,
  })
  const [userData, setUserData] = useState<User | null>(null)
  const [loadedUserId, setLoadedUserId] = useState<string | null>(null)

  const t = useTranslations('Profile')
  const router = useRouter()
  const { data: session, update } = useSession()
  const userId = params?.slug

  const isInitialLoading = Boolean(userId) && loadedUserId !== userId
  const isAvatarLoading = isInitialLoading || uploading.avatar
  const isCoverLoading = isInitialLoading || uploading.cover
  const isPremiumUser = userData?.role === USER_ROLES.PREMIUM_USER

  const isCreator = useMemo(() => {
    return params?.slug === session?.user?.id
  }, [session?.user?.id, params?.slug])

  useEffect(() => {
    if (!userId) return

    let cancelled = false
    loadUserInfo(userId)
      .then((data) => {
        if (!cancelled && data?.email) {
          setUserData(data)
        }
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          console.error('Profile - Error loading user data:', error)
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoadedUserId(userId)
        }
      })

    return () => {
      cancelled = true
    }
  }, [userId])

  const items = useMemo<TabsProps['items']>(() => {
    const defaultTabs: TabsProps['items'] = [
      {
        key: 'patterns',
        label: t('tabs.patterns'),
        children: <FreePatterns userId={userId} isCreator={isCreator} />,
      },
      {
        key: 'collections',
        label: t('tabs.collections'),
        children: <Collections userId={userId} isCreator={isCreator} />,
      },
    ]

    return isCreator
      ? [
          ...defaultTabs,
          {
            key: 'likes',
            label: t('tabs.like'),
            children: <LikedPatterns userId={userId} />,
          },
          {
            key: 'info',
            label: t('tabs.info'),
            children: <UserInfo userData={userData} setUserData={setUserData} />,
          },
          {
            key: 'change_password',
            label: t('tabs.change_password'),
            children: <ChangePassword />,
          },
        ]
      : defaultTabs
  }, [isCreator, userId, t, userData])

  const onUploadAvatar = useCallback(
    async (file: string) => {
      if (!file) return
      setUploading((prev) => ({ ...prev, avatar: true }))
      try {
        const updatedUser = await updateUserProfile({
          imageUrl: file,
        })

        if (updatedUser) {
          notification.success({
            message: t('message.upload_avatar_success'),
          })
          setUserData(updatedUser)
          await update({ imageUrl: file })
        }
      } finally {
        setUploading((prev) => ({ ...prev, avatar: false }))
      }
    },
    [t, update],
  )

  const onUploadCover = useCallback(
    async (file: string) => {
      if (!file) return
      setUploading((prev) => ({ ...prev, cover: true }))
      try {
        const updatedUser = await updateUserProfile({
          backgroundImageUrl: file,
        })
        setUserData(updatedUser)
        notification.success({
          message: t('message.upload_cover_success'),
        })
      } finally {
        setUploading((prev) => ({ ...prev, cover: false }))
      }
    },
    [t],
  )

  return (
    <div className={styles.profileContainer}>
      <div className={styles.profileHeader}>
        <div className={styles.profileCoverImage}>
          <Button
            type="primary"
            shape="circle"
            onClick={() => router.back()}
            icon={<LeftOutlined />}
            className={styles.profileBackButton}
          />
          {isCoverLoading ? (
            <Skeleton.Node className={styles.skeletonCover} active={isCoverLoading} />
          ) : (
            <Image
              src={
                userData?.backgroundImageUrl && userData.backgroundImageUrl.trim()
                  ? userData.backgroundImageUrl
                  : defaultBackground
              }
              alt="User cover image"
              fill
              sizes="100vw"
              className={styles.coverImage}
            />
          )}

          <Flex
            className={`${styles.profileAvatar} container`}
            align="center"
            justify="start"
            gap="10px"
          >
            <span
              className={`${styles.profileAvatarImage} ${isPremiumUser ? 'premium-avatar' : ''}`.trim()}
            >
              {isAvatarLoading ? (
                <Skeleton.Image active className={styles.skeletonAvatar} />
              ) : (
                <Image
                  src={
                    userData?.imageUrl && userData.imageUrl.trim() ? userData.imageUrl : defaultUser
                  }
                  alt="User Avatar"
                  width={120}
                  height={120}
                  priority
                />
              )}
              {isPremiumUser && <PremiumCrown size="lg" />}
              {isCreator && (
                <SingleUpload
                  className={styles.profileAvatarImageUpload}
                  onUpload={onUploadAvatar}
                  icon={<CameraOutlined />}
                  page="profile"
                />
              )}
            </span>
            <span>
              {!userData?.name ? (
                <Skeleton active title={{ width: '240px' }} paragraph={{ rows: 1 }} />
              ) : (
                <>
                  <div className={styles.profileInfoName}>
                    {userData?.name}
                    {isPremiumUser && (
                      <Tag color="gold" className={styles.premiumTag}>
                        <StarFilled /> Premium
                      </Tag>
                    )}
                  </div>

                  {userData?.gender && (
                    <div className={styles.profileInfoGender}>
                      <UserOutlined />
                      :&nbsp;
                      <span>
                        {userData?.gender === GENDER.male
                          ? t('info.gender_male')
                          : t('info.gender_female')}
                      </span>
                    </div>
                  )}
                </>
              )}
            </span>
          </Flex>
          {isCreator && (
            <SingleUpload
              page="profile"
              className={styles.profileCoverImageUpload}
              onUpload={onUploadCover}
              icon={<CameraOutlined />}
            />
          )}
        </div>
        <div className={styles.profileDark} />
      </div>

      <div className={`${styles.profilePage} container`}>
        <Tabs defaultActiveKey="patterns" items={items} className={styles.profileTabs} />
      </div>
    </div>
  )
}

export default ProfileDetail
