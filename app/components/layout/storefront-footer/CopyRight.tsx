import Link from 'next/link'

import { FacebookOutlined, YoutubeOutlined } from '@ant-design/icons'
import { Divider, Space } from 'antd'

import { SOCIAL_LINKS } from '@/app/lib/constants'

import type { ReactNode } from 'react'

import styles from './StorefrontFooter.module.scss'

const SocialLink = ({ href, icon }: { href: string; icon: ReactNode }) => (
	<Link target='_blank' href={href}>
		{icon}
	</Link>
);

const CopyRight = () => (
	<div className={styles.copyrightWrap}>
		<p className={styles.copyright}>Tiểu Phương © {new Date().getFullYear()} Created by Lượm & Phương</p>
		<Space className={styles.socialLink} style={{ width: '100%', justifyContent: 'center' }}>
			<SocialLink
				href={SOCIAL_LINKS.FACEBOOK}
				icon={<FacebookOutlined
					style={{ fontSize: 22 }} />}
			/>
			<Divider type='vertical' />
			<SocialLink
				href={SOCIAL_LINKS.YOUTUBE}
				icon={<YoutubeOutlined
					style={{ fontSize: 24 }} />}
			/>
		</Space>
	</div>
);


export default CopyRight;
