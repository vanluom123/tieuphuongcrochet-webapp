import Link from 'next/link'

import { Button, Result } from 'antd'
import { getTranslations } from 'next-intl/server'

import { ROUTE_PATH } from '@/app/lib/constants'

import type { Metadata } from 'next'
import type { ReactNode } from 'react'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('NotFound')

  return {
    title: t('title'),
  }
}

export default async function NotFound(): Promise<ReactNode> {
  const t = await getTranslations('NotFound')

  return (
    <Result
      status="404"
      title={t('title')}
      subTitle={t('description')}
      extra={
        <Button className="btn-border" type="primary">
          <Link href={ROUTE_PATH.HOME}>{t('back_home')}</Link>
        </Button>
      }
    />
  )
}
