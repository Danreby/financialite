import React from 'react'
import CategoryBadge from '@/Components/common/CategoryBadge'

function formatCurrency(value) {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2,
  }).format(Number(value) || 0)
}

function formatTime(dateString) {
  if (!dateString) return ''
  const date = new Date(dateString)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
}

export default function ExtratoTransactionRow({ transaction, onSelect }) {
  const {
    title,
    description,
    type,
    status,
    amount,
    installment_amount,
    total_installments,
    current_installment,
    is_recurring,
    bank_name,
    category_name,
    category_icon,
    category_color,
    created_at,
  } = transaction || {}

  const displayValue = type === 'credit' ? installment_amount ?? amount : amount
  const isDebit = type === 'debit'

  const statusConfig = {
    paid: {
      label: 'Pago',
      className: 'bg-success-soft text-success-strong',
    },
    overdue: {
      label: 'Vencido',
      className: 'bg-danger-soft text-danger-strong',
    },
    unpaid: {
      label: 'Em aberto',
      className: 'bg-surface-sunken text-content-secondary',
    },
  }

  const statusInfo = statusConfig[status] || statusConfig.unpaid

  const installmentLabel =
    total_installments && total_installments > 1
      ? `${current_installment || 1}/${total_installments}`
      : null

  return (
    <div
      className={`flex items-center gap-3 rounded-xl px-3 py-2.5 transition ${onSelect ? 'cursor-pointer hover:bg-surface-sunken active:bg-surface-sunken' : 'hover:bg-surface-sunken'}`}
      onClick={() => onSelect?.(transaction)}
      role={onSelect ? 'button' : undefined}
      tabIndex={onSelect ? 0 : undefined}
      onKeyDown={(e) => { if (onSelect && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); onSelect(transaction); } }}
    >
      <div
        className='flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full text-sm bg-danger-soft text-danger-strong'
      >
        ↓
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-sm font-medium text-content-primary truncate">
            {title}
          </span>
          {installmentLabel && (
            <span className="rounded-full bg-theme-accent-soft px-1.5 py-0.5 text-xs font-semibold text-theme-accent">
              {installmentLabel}
            </span>
          )}
          {is_recurring && (
            <span className="rounded-full bg-info-soft px-1.5 py-0.5 text-xs font-semibold text-info-strong">
              Recorrente
            </span>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2 mt-0.5">
          {category_name && (
            <CategoryBadge name={category_name} icon={category_icon} color={category_color} size="sm" />
          )}
          {bank_name && (
            <span className="text-xs text-content-muted">{bank_name}</span>
          )}
          <span className="text-xs text-content-muted">{formatTime(created_at)}</span>
        </div>
      </div>

      <div className="flex flex-col items-end gap-1 flex-shrink-0">
        <span
          className='text-sm font-semibold text-danger-strong'
        >
          - {formatCurrency(displayValue)}
        </span>
        <span className={`rounded-full px-1.5 py-0.5 text-xs font-medium ${statusInfo.className}`}>
          {statusInfo.label}
        </span>
      </div>
    </div>
  )
}
