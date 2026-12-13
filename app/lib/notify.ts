'use client'

import { useEffect } from 'react'
import { App } from 'antd'
import type { MessageInstance } from 'antd/es/message/interface'
import type { ModalStaticFunctions } from 'antd/es/modal/confirm'
import type { NotificationInstance } from 'antd/es/notification/interface'

let message: MessageInstance
let notification: NotificationInstance
let modal: Omit<ModalStaticFunctions, 'warn'>

const Notify = () => {
  const staticFunction = App.useApp()

  useEffect(() => {
    message = staticFunction.message
    modal = staticFunction.modal
    notification = staticFunction.notification
  }, [staticFunction.message, staticFunction.modal, staticFunction.notification])

  return null
}

export default Notify
export { message, modal, notification }
