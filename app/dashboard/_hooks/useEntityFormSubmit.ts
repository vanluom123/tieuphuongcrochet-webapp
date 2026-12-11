'use client'

import { useCallback, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'

import { notification } from '@/app/lib/notify'

import type { FormInstance } from 'antd'
import type { ResponseData } from '@/app/lib/types'

export interface UseEntityFormSubmitOptions<TValues, TPayload, TResult = unknown> {
  form: FormInstance<TValues>
  entityId?: string
  entityLabel: string
  redirectPath: string
  fallbackErrorMessage?: string
  preparePayload: (values: TValues, entityId?: string) => Promise<TPayload>
  submitEntity: (payload: TPayload) => Promise<ResponseData<TResult>>
  onSuccessReset?: () => void
}

export interface UseEntityFormSubmitResult<TValues> {
  isSubmitting: boolean
  handleSubmit: (values: TValues) => Promise<void>
  handleCancel: () => void
}

export function useEntityFormSubmit<TValues, TPayload = TValues, TResult = unknown>({
  form,
  entityId,
  entityLabel,
  redirectPath,
  fallbackErrorMessage,
  preparePayload,
  submitEntity,
  onSuccessReset,
}: UseEntityFormSubmitOptions<TValues, TPayload, TResult>): UseEntityFormSubmitResult<TValues> {
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const isSubmittingRef = useRef(false)

  const handleSubmit = useCallback(
    async (values: TValues) => {
      if (isSubmittingRef.current) return
      isSubmittingRef.current = true
      setIsSubmitting(true)
      try {
        const payload = await preparePayload(values, entityId)
        const res = await submitEntity(payload)
        if (res.success) {
          const action = entityId ? 'Update' : 'Create'
          notification.success({
            message: 'Success',
            description: `${action} ${entityLabel} successfully`,
          })
          form.resetFields()
          onSuccessReset?.()
          router.push(redirectPath)
        } else {
          notification.error({
            message: 'Failed',
            description: res.message || fallbackErrorMessage,
          })
        }
      } catch (error: unknown) {
        notification.error({
          message: 'Save failed',
          description: error instanceof Error ? error.message : undefined,
        })
      } finally {
        isSubmittingRef.current = false
        setIsSubmitting(false)
      }
    },
    [
      entityId,
      entityLabel,
      fallbackErrorMessage,
      form,
      onSuccessReset,
      preparePayload,
      redirectPath,
      router,
      submitEntity,
    ],
  )

  const handleCancel = useCallback(() => {
    form.resetFields()
    router.back()
  }, [form, router])

  return {
    isSubmitting,
    handleSubmit,
    handleCancel,
  }
}
