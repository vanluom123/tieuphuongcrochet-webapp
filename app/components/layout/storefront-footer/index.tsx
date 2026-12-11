import { memo } from 'react'
import Image from 'next/image'
import Link from 'next/link'

import { Col, Flex, Row } from 'antd'
import { useTranslations } from 'next-intl'

import { FOOTER_LINK, ROUTE_PATH } from '@/app/lib/constants'
import logo from '@/public/logo.png'

import CopyRight from './CopyRight'

import styles from './StorefrontFooter.module.scss'

const FOOTER_GUTTER: [number, number] = [48, 12]

interface FooterProps {
  currentNav: string
}

function getActiveClass(path: string, currentNav: string): string {
  if (currentNav === ROUTE_PATH.HOME) {
    return path === currentNav ? styles.actived : ''
  }
  return path.includes(currentNav) ? styles.actived : ''
}

const FooterPage: React.FC<FooterProps> = ({ currentNav }) => {
  const t = useTranslations('MenuNav')

  return (
    <footer className={styles.footerWrap}>
      <Flex vertical align="center">
        <Image className={styles.footerLogo} src={logo} alt="Logo" width={300} height={360} />
        <Row className={styles.footerLinkWrap} gutter={FOOTER_GUTTER}>
          {FOOTER_LINK.map(({ name, path }, index) => (
            <Col
              className={getActiveClass(path, currentNav)}
              key={`${name}_${index}`}
              md={8}
              xs={12}
            >
              <Link className={styles.footerLink} href={path}>
                {t(name)}
              </Link>
            </Col>
          ))}
        </Row>
        <CopyRight />
      </Flex>
    </footer>
  )
}

export default memo(FooterPage)
