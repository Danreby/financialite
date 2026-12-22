import React from 'react'
import { AlertTriangle, XCircle, CheckCircle, Info, Bell } from 'lucide-react'

const CONFIG = {
  warning: {
    Icon: AlertTriangle,
    bg: 'bg-warning-soft',
    text: 'text-warning-strong',
  },
  error: {
    Icon: XCircle,
    bg: 'bg-danger-soft',
    text: 'text-danger-strong',
  },
  success: {
    Icon: CheckCircle,
    bg: 'bg-success-soft',
    text: 'text-success-strong',
  },
  info: {
    Icon: Info,
    bg: 'bg-info-soft',
    text: 'text-info-strong',
  },
}

export default function NotificationIcon({ type = 'info', className = '' }) {
  const cfg = CONFIG[type] ?? CONFIG.info
  const { Icon } = cfg

  return (
    <span
      className={`inline-flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full ${cfg.bg} ${cfg.text} ${className}`}
      aria-hidden="true"
    >
      <Icon size={15} strokeWidth={2} />
    </span>
  )
}
