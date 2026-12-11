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
const Collections = dynamic(() => import('@/app/components/features/profile/Collections'), {
  ssr: false,
})
const LikedPatterns = dynamic(() => import('@/app/components/features/profile/LikedPatterns'), {
  ssr: false,
})
const UserInfo = dynamic(() => import('@/app/components/features/profile/UserInfo'), {
  ssr: false,
})
const ChangePassword = dynamic(() => import('@/app/components/features/profile/ChangePassword'), {
  ssr: false,
})
const SingleUpload = dynamic(() => import('@/app/components/ui/file-upload/SingleUpload'), {
  ssr: false,
})

const BACK_ICON = <LeftOutlined />
const CAMERA_ICON = <CameraOutlined />
const USER_ICON = <UserOutlined />
const PREMIUM_CROWN = <PremiumCrown size="lg" />
const AVATAR_SKELETON = <Skeleton.Image active className={styles.skeletonAvatar} />
const NAME_SKELETON = <Skeleton active title={{ width: '240px' }} paragraph={{ rows: 1 }} />
const PREMIUM_TAG = (
  <Tag color="gold" className={styles.premiumTag}>
    <StarFilled /> Premium
  </Tag>
)

interface ProfileDetailProps {
  readonly userId: string
}

const ProfileDetail = ({ userId }: ProfileDetailProps) => {
  const [uploading, setUploading] = useState({
    avatar: false,
    cover: false,
  })
  const [userData, setUserData] = useState<User | null>(null)
  const [loadedUserId, setLoadedUserId] = useState<string | null>(null)

  const t = useTranslations('Profile')
  const router = useRouter()
  const { data: session, update } = useSession()

  const isInitialLoading = Boolean(userId) && loadedUserId !== userId
  const isAvatarLoading = isInitialLoading || uploading.avatar
  const isCoverLoading = isInitialLoading || uploading.cover
  const isPremiumUser = userData?.role === USER_ROLES.PREMIUM_USER
  const isCreator = Boolean(userId) && userId === session?.user?.id

  const coverImageSrc = userData?.backgroundImageUrl?.trim() || defaultBackground
  const avatarImageSrc = userData?.imageUrl?.trim() || defaultUser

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

  const tabItems = useMemo<TabsProps['items']>(() => {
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

  const handleBack = useCallback(() => {
    router.back()
  }, [router])

  const handleUploadAvatar = useCallback(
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
      } catch (error: unknown) {
        console.error('Profile - Error uploading avatar:', error)
        notification.error({
          message: t('info.update_error'),
          description: error instanceof Error ? error.message : undefined,
        })
      } finally {
        setUploading((prev) => ({ ...prev, avatar: false }))
      }
    },
    [t, update],
  )

  const handleUploadCover = useCallback(
    async (file: string) => {
      if (!file) return
      setUploading((prev) => ({ ...prev, cover: true }))
      try {
        const updatedUser = await updateUserProfile({
          backgroundImageUrl: file,
        })
        if (updatedUser) {
          setUserData(updatedUser)
          notification.success({
            message: t('message.upload_cover_success'),
          })
        }
      } catch (error: unknown) {
        console.error('Profile - Error uploading cover:', error)
        notification.error({
          message: t('info.update_error'),
          description: error instanceof Error ? error.message : undefined,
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
            aria-label="Go back"
            onClick={handleBack}
            icon={BACK_ICON}
            className={styles.profileBackButton}
          />
          {isCoverLoading ? (
            <Skeleton.Node className={styles.skeletonCover} active />
          ) : (
            <Image
              src={coverImageSrc}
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
                AVATAR_SKELETON
              ) : (
                <Image src={avatarImageSrc} alt="User Avatar" width={120} height={120} priority />
              )}
              {isPremiumUser ? PREMIUM_CROWN : null}
              {isCreator ? (
                <SingleUpload
                  className={styles.profileAvatarImageUpload}
                  onUpload={handleUploadAvatar}
                  icon={CAMERA_ICON}
                  page="profile"
                />
              ) : null}
            </span>
            <span>
              {!userData?.name ? (
                NAME_SKELETON
              ) : (
                <>
                  <div className={styles.profileInfoName}>
                    {userData.name}
                    {isPremiumUser ? PREMIUM_TAG : null}
                  </div>

                  {userData.gender ? (
                    <div className={styles.profileInfoGender}>
                      {USER_ICON}
                      :&nbsp;
                      <span>
                        {userData.gender === GENDER.male
                          ? t('info.gender_male')
                          : t('info.gender_female')}
                      </span>
                    </div>
                  ) : null}
                </>
              )}
            </span>
          </Flex>
          {isCreator ? (
            <SingleUpload
              page="profile"
              className={styles.profileCoverImageUpload}
              onUpload={handleUploadCover}
              icon={CAMERA_ICON}
            />
          ) : null}
        </div>
        <div className={styles.profileDark} />
      </div>

      <div className={`${styles.profilePage} container`}>
        <Tabs defaultActiveKey="patterns" items={tabItems} className={styles.profileTabs} />
      </div>
    </div>
  )
}

export default ProfileDetail
