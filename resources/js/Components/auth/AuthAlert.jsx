import { Link } from '@inertiajs/react'
import { AlertTriangle, CircleCheck, CircleX, Info } from 'lucide-react'

const VARIANTS = {
  error: { icon: CircleX, className: 'border-danger/40 bg-danger-soft text-danger-strong' },
  warning: { icon: AlertTriangle, className: 'border-warning/40 bg-warning-soft text-warning-strong' },
  info: { icon: Info, className: 'border-info/40 bg-info-soft text-info-strong' },
  success: { icon: CircleCheck, className: 'border-success/40 bg-success-soft text-success-strong' },
}

/** Aviso do formulário inteiro, com um atalho opcional: action = { label, href } ou { label, onClick }. */
export default function AuthAlert({ variant = 'error', action, className = '', children }) {
  const { icon: Icon, className: tone } = VARIANTS[variant]
  const linkClass = 'font-semibold underline underline-offset-2 hover:no-underline'

  return (
    <div role={variant === 'error' ? 'alert' : 'status'} className={`flex items-start gap-2.5 rounded-chip border px-3.5 py-3 text-sm leading-5 ${tone} ${className}`}>
      <Icon aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
      <p className="min-w-0 flex-1 text-content-primary">
        {children}
        {action && ' '}
        {action?.href && <Link href={action.href} className={linkClass}>{action.label}</Link>}
        {action?.onClick && <button type="button" onClick={action.onClick} className={linkClass}>{action.label}</button>}
      </p>
    </div>
  )
}
