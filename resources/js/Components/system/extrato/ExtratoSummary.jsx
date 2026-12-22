import React from 'react'
import { formatCurrencyBRL } from '@/Lib/formatters'

export default function ExtratoSummary({ summary }) {
  if (!summary) return null

  const cards = [
    {
      label: 'Renda mensal',
      value: summary.total_income,
      color: 'text-success-strong',
      bg: 'bg-success-soft',
      border: 'border-success/30',
      icon: '💰',
    },
    {
      label: 'Total de gastos',
      value: summary.total_expenses,
      color: 'text-danger-strong',
      bg: 'bg-danger-soft',
      border: 'border-danger/30',
      icon: '📉',
    },
    {
      label: 'Gastos pagos',
      value: summary.total_paid,
      color: 'text-info-strong',
      bg: 'bg-info-soft',
      border: 'border-info/30',
      icon: '✅',
    },
    {
      label: 'Gastos pendentes',
      value: summary.total_unpaid,
      color: 'text-warning-strong',
      bg: 'bg-warning-soft',
      border: 'border-warning/30',
      icon: '⏳',
    },
    {
      label: 'Saldo',
      value: summary.balance,
      color: summary.balance >= 0
        ? 'text-success-strong'
        : 'text-danger-strong',
      bg: summary.balance >= 0
        ? 'bg-success-soft'
        : 'bg-danger-soft',
      border: summary.balance >= 0
        ? 'border-success/30'
        : 'border-danger/30',
      icon: '💵',
    },
  ]

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
      {cards.map((card) => (
        <div
          key={card.label}
          className={`rounded-xl border ${card.border} ${card.bg} p-3 sm:p-4`}
        >
          <div className="flex items-center gap-2 mb-1">
            <span className="text-base">{card.icon}</span>
            <span className="text-xs font-medium text-content-secondary truncate">
              {card.label}
            </span>
          </div>
          <p className={`text-sm sm:text-lg font-bold ${card.color} truncate`}>
            {formatCurrencyBRL(card.value)}
          </p>
        </div>
      ))}
    </div>
  )
}
