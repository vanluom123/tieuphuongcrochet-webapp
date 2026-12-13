'use client'

import React, { useCallback } from 'react'
import dynamic from 'next/dynamic'
import Image from 'next/image'

import { Modal } from 'antd'
import { useTranslations } from 'next-intl'

import { useAuthModal } from '@/app/context/AuthModalProvider'
import logo from '@/public/logo.png'

import type { AuthIntent } from '@/app/lib/auth/types'

import styles from './AuthModal.module.scss'

const LoginForm = dynamic(() => import('./forms/LoginForm'), { ssr: false })
const RegisterForm = dynamic(() => import('./forms/RegisterForm'), { ssr: false })
const ForgotPasswordForm = dynamic(() => import('./forms/ForgotPasswordForm'), { ssr: false })
const ResendVerificationForm = dynamic(() => import('./forms/ResendVerificationForm'), {
  ssr: false,
})

const INTENT_KEYS = {
  save_pattern: 'intent_save_pattern',
  like: 'intent_like',
  comment: 'intent_comment',
} as const satisfies Record<AuthIntent, string>

const MODAL_STYLES = {
  mask: { backgroundColor: 'rgba(41, 41, 41, 0.45)' },
} as const

const AuthModal: React.FC = () => {
  const { open, view, intent, prefillEmail, closeAuth, setAuthView, handleLoginSuccess } =
    useAuthModal()
  const tLogin = useTranslations('Login')
  const tRegister = useTranslations('Register')
  const tForgot = useTranslations('ForgotPassword')
  const tResend = useTranslations('ResendVerification')
  const tAuth = useTranslations('Auth')

  const handleNavigateLogin = useCallback(() => {
    setAuthView('login')
  }, [setAuthView])

  const handleBackToLoginFromResend = useCallback(() => {
    setAuthView('login', { email: '' })
  }, [setAuthView])

  const handleNavigateRegisterFromResend = useCallback(() => {
    setAuthView('register', { email: '' })
  }, [setAuthView])

  const title =
    view === 'register'
      ? tRegister('title')
      : view === 'forgot'
        ? tForgot('title')
        : view === 'resend_verification'
          ? tResend('title')
          : tLogin('title')

  const subtitle = view === 'login' && intent ? tAuth(INTENT_KEYS[intent]) : null

  return (
    <Modal
      open={open}
      onCancel={closeAuth}
      footer={null}
      centered
      width={440}
      className={styles.authModal}
      destroyOnHidden
      styles={MODAL_STYLES}
    >
      {open ? (
        <div className={styles.authModalPanel}>
          <header className={styles.authModalHeader}>
            <Image src={logo} alt="Tiệm len Tiểu Phương" width={48} height={48} />
            <div className={styles.authModalHeading}>
              <h2 className={styles.authModalTitle}>{title}</h2>
              {subtitle ? <p className={styles.authModalSubtitle}>{subtitle}</p> : null}
            </div>
          </header>
          <div className={styles.authModalBody} key={view}>
            {view === 'login' ? (
              <LoginForm onNavigate={setAuthView} onLoginSuccess={handleLoginSuccess} />
            ) : null}
            {view === 'register' ? <RegisterForm onNavigateLogin={handleNavigateLogin} /> : null}
            {view === 'forgot' ? <ForgotPasswordForm onBackToLogin={handleNavigateLogin} /> : null}
            {view === 'resend_verification' ? (
              <ResendVerificationForm
                initialEmail={prefillEmail}
                onBackToLogin={handleBackToLoginFromResend}
                onNavigateRegister={handleNavigateRegisterFromResend}
              />
            ) : null}
          </div>
        </div>
      ) : null}
    </Modal>
  )
}

export default AuthModal
