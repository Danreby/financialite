import React from 'react'
import { formatCurrencyBRL } from '@/Lib/formatters'

const TYPE_CONFIG = {
  salary: { label: 'Salário', emoji: '💰', color: 'bg-success' },
  freelance: { label: 'Freelance', emoji: '💻', color: 'bg-info' },
  investment: { label: 'Investimento', emoji: '📈', color: 'bg-theme-accent' },
  rental: { label: 'Aluguel', emoji: '🏠', color: 'bg-warning' },
  benefit: { label: 'Benefício', emoji: '🎁', color: 'bg-danger' },
  pix: { label: 'Pix', emoji: '⚡', color: 'bg-success' },
  other: { label: 'Outros', emoji: '📋', color: 'bg-content-subtle' },
}

export default function ReceitasTypeBreakdown({ incomesByType = {}, totalMonthly = 0 }) {
  const entries = Object.entries(incomesByType)
    .map(([type, items]) => {
      const total = items.reduce((sum, i) => sum + Number(i.amount || 0), 0)
      return { type, items, total, count: items.length }
    })
    .sort((a, b) => b.total - a.total)

  if (entries.length === 0) {
    return (
      <div className="surface-card relative overflow-hidden p-5 sm:p-6 flex items-center justify-center min-h-[180px]">
        <p className="text-sm text-content-muted">Nenhuma receita registrada</p>
      </div>
    )
  }

  return (
    <div className="surface-card relative overflow-hidden p-5 sm:p-6 flex flex-col gap-4">
      <h3 className="text-sm font-semibold text-content-secondary">
        Por Tipo
      </h3>

      <div className="flex flex-col gap-3">
        {entries.map(({ type, total, count }) => {
          const cfg = TYPE_CONFIG[type] || TYPE_CONFIG.other
          const pct = totalMonthly > 0 ? (total / totalMonthly) * 100 : 0

          return (
            <div key={type} className="group">
              <div className="flex items-center justify-between mb-1.5">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-base flex-shrink-0">{cfg.emoji}</span>
                  <span className="text-xs sm:text-sm font-medium text-content-secondary truncate">
                    {cfg.label}
                  </span>
                  <span className="text-xs text-content-muted flex-shrink-0">({count})</span>
                </div>
                <span className="text-xs sm:text-sm font-semibold text-content-primary flex-shrink-0 ml-2">
                  {formatCurrencyBRL(total)}
                </span>
              </div>

              <div className="relative h-2 rounded-full bg-surface-sunken overflow-hidden">
                <div
                  className={`absolute inset-y-0 left-0 rounded-full ${cfg.color} transition-all duration-500`}
                  style={{ width: `${Math.max(pct, 1)}%` }}
                />
              </div>

              <div className="text-right mt-0.5">
                <span className="text-xs text-content-muted">{pct.toFixed(1)}%</span>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
