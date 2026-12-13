import { memo } from 'react'
import Link from 'next/link'

import { FacebookOutlined, YoutubeOutlined } from '@ant-design/icons'
import { Divider, Space } from 'antd'

import { SOCIAL_LINKS } from '@/app/lib/constants'

import type { ReactNode } from 'react'

import styles from './StorefrontFooter.module.scss'

const SPACE_STYLE = { width: '100%', justifyContent: 'center' } as const
const FACEBOOK_ICON = <FacebookOutlined style={{ fontSize: 22 }} />
const YOUTUBE_ICON = <YoutubeOutlined style={{ fontSize: 24 }} />

const SocialLink = ({ href, icon }: { href: string; icon: ReactNode }) => (
  <Link target="_blank" href={href}>
    {icon}
  </Link>
)

const CopyRight = () => (
  <div className={styles.copyrightWrap}>
    <p className={styles.copyright}>
      Tiểu Phương © {new Date().getFullYear()} Created by Lượm &amp; Phương
    </p>
    <Space className={styles.socialLink} style={SPACE_STYLE}>
      <SocialLink href={SOCIAL_LINKS.FACEBOOK} icon={FACEBOOK_ICON} />
      <Divider type="vertical" />
      <SocialLink href={SOCIAL_LINKS.YOUTUBE} icon={YOUTUBE_ICON} />
    </Space>
  </div>
)

export default memo(CopyRight)
