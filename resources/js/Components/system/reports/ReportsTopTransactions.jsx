import React, { useMemo } from 'react'
import CategoryBadge from '@/Components/common/CategoryBadge'
import { formatCurrencyBRL } from '@/Lib/formatters'

function formatDate(dateString) {
  if (!dateString) return '-'
  const date = new Date(dateString)
  if (Number.isNaN(date.getTime())) return '-'
  return date.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' })
}

export default function ReportsTopTransactions({ transactions = [], onSelect, limit = 8 }) {
    const deduped = useMemo(() => {
    const seen = new Map()
    for (const tx of transactions) {
      const baseId = String(tx.id).replace(/-\d+$/, '')
      if (!seen.has(baseId)) {
        seen.set(baseId, tx)
      }
    }
    return [...seen.values()]
  }, [transactions])

  const top = [...deduped]
    .sort((a, b) => {
      const av = a.type === 'credit' ? (a.installment_amount ?? a.amount) : a.amount
      const bv = b.type === 'credit' ? (b.installment_amount ?? b.amount) : b.amount
      return bv - av
    })
    .slice(0, limit)

  if (top.length === 0) {
    return (
      <div className="p-3 surface-card relative overflow-hidden sm:p-3 lg:p-4">
        <h2 className="text-base sm:text-lg font-semibold text-content-primary">
          Maiores transações
        </h2>
        <p className="mt-2 text-xs sm:text-sm text-content-muted">
          Nenhuma transação encontrada.
        </p>
      </div>
    )
  }

  const maxValue = top[0]
    ? (top[0].type === 'credit'
        ? (top[0].installment_amount ?? top[0].amount)
        : top[0].amount)
    : 1

  return (
    <div className="p-3 surface-card relative overflow-hidden sm:p-3 lg:p-4">
      <div className="flex items-center justify-between mb-3">
        <div>
          <h2 className="text-base sm:text-lg font-semibold text-content-primary">
            Maiores transações
          </h2>
          <p className="text-xs text-content-muted mt-0.5">
            Top {top.length} por valor no período
          </p>
        </div>
      </div>

      <div className="space-y-2">
        {top.map((tx, i) => {
          const value = tx.type === 'credit' ? (tx.installment_amount ?? tx.amount) : tx.amount
          const pct = maxValue > 0 ? (value / maxValue) * 100 : 0
          const isCredit = tx.type === 'credit'

          return (
            <div
              key={`${tx.id}-${i}`}
              className={`rounded-xl p-2.5 border border-transparent transition-colors ${
                onSelect
                  ? 'cursor-pointer hover:bg-surface-sunken hover:border-line active:bg-surface-sunken'
                  : ''
              }`}
              onClick={() => onSelect?.(tx)}
              role={onSelect ? 'button' : undefined}
              tabIndex={onSelect ? 0 : undefined}
              onKeyDown={(e) => {
                if (onSelect && (e.key === 'Enter' || e.key === ' ')) {
                  e.preventDefault()
                  onSelect(tx)
                }
              }}
            >
              <div className="flex items-start justify-between gap-2 mb-1.5">
                <div className="flex items-center gap-2 min-w-0 flex-1">
                  <span className="flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full text-xs font-bold bg-surface-sunken text-content-muted">
                    {i + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs sm:text-sm font-medium text-content-primary truncate">
                      {tx.title}
                    </p>
                    <div className="flex flex-wrap items-center gap-1.5 mt-0.5">
                      {tx.category_name && (
                        <CategoryBadge
                          name={tx.category_name}
                          icon={tx.category_icon}
                          color={tx.category_color}
                          size="sm"
                        />
                      )}
                      <span className="text-xs text-content-muted">
                        {formatDate(tx.created_at)}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex flex-col items-end flex-shrink-0">
                  <span className={`text-xs sm:text-sm font-bold ${isCredit ? 'text-success-strong' : 'themed-amount'}`}>
                    {formatCurrencyBRL(value)}
                  </span>
                  {isCredit && tx.total_installments > 1 && (
                    <span className="text-xs text-content-muted">
                      {tx.display_installment ?? tx.current_installment ?? 1}/{tx.total_installments}x
                    </span>
                  )}
                </div>
              </div>

              <div className="h-1.5 rounded-full bg-surface-sunken overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ease-out ${
                    isCredit
                      ? 'bg-success'
                      : 'bg-danger'
                  }`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
