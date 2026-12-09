'use client'

import React from 'react'

import styles from './AuthTextLink.module.scss'

interface AuthTextLinkProps {
  children: React.ReactNode
  onClick: () => void
  className?: string
}

const AuthTextLink: React.FC<AuthTextLinkProps> = ({ children, onClick, className = '' }) => (
  <button type="button" className={`${styles.authTextLink} ${className}`.trim()} onClick={onClick}>
    {children}
  </button>
)

export default AuthTextLink
