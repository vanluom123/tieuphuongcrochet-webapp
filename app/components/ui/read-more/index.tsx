'use client'

import Link from 'next/link'

import { useTranslations } from 'next-intl'

import styles from './ReadMoreButton.module.scss'

interface ReadMoreBtnProps {
  path: string
  className?: string
}

const ReadMoreBtn = ({ path, className = '' }: ReadMoreBtnProps) => {
  const t = useTranslations('Btn')
  const classes = [styles.readmoreBtn, className].filter(Boolean).join(' ')

  return (
    <div className={classes}>
      <Link href={path}>{t('readMore')}</Link>
    </div>
  )
}

export default ReadMoreBtn
