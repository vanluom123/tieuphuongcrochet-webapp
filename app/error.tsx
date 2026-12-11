'use client'

import { useEffect } from 'react'

import { Button, Result } from 'antd'
import { useTranslations } from 'next-intl'

import type { ReactNode } from 'react'

interface ErrorPageProps {
  error: Error & { digest?: string }
  reset: () => void
}

export default function ErrorPage({ error, reset }: ErrorPageProps): ReactNode {
  const t = useTranslations('Error')

  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <Result
      status="500"
      title={t('title')}
      subTitle={t('description')}
      extra={
        <Button className="btn-border" type="primary" onClick={reset}>
          {t('try_again')}
        </Button>
      }
    />
  )
}
