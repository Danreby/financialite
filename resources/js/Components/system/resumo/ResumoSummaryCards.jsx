import React from 'react'
import { TrendingUp, TrendingDown, Wallet } from 'lucide-react'
import { formatCurrencyBRL } from '@/Lib/formatters'

export default function ResumoSummaryCards({ summary = {}, isLoading = false }) {
  const { total_income = 0, total_expenses = 0, balance = 0 } = summary

  const cards = [
    {
      title: 'Receitas',
      value: total_income,
      icon: TrendingUp,
      colorClass: 'text-success-strong',
      bgClass: 'bg-success-soft',
      iconBg: 'bg-success-soft',
    },
    {
      title: 'Despesas',
      value: total_expenses,
      icon: TrendingDown,
      colorClass: 'text-danger-strong',
      bgClass: 'bg-danger-soft',
      iconBg: 'bg-danger-soft',
    },
    {
      title: 'Saldo',
      value: balance,
      icon: Wallet,
      colorClass: balance >= 0 ? 'text-info-strong' : 'text-danger-strong',
      bgClass: balance >= 0 ? 'bg-info-soft' : 'bg-danger-soft',
      iconBg: balance >= 0 ? 'bg-info-soft' : 'bg-danger-soft',
    },
  ]

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 lg:gap-4">
      {cards.map((card) => {
        const Icon = card.icon
        return (
          <div
            key={card.title}
            className={`relative overflow-hidden surface-card p-4 sm:p-5 transition-all ${isLoading ? 'opacity-60' : ''}`}
          >
            <div className="flex items-center gap-3">
              <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${card.iconBg}`}>
                <Icon className={`w-5 h-5 ${card.colorClass}`} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs text-content-muted font-medium">
                  {card.title}
                </p>
                <p className={`text-lg sm:text-xl lg:text-2xl font-bold mt-0.5 ${card.colorClass}`}>
                  {formatCurrencyBRL(card.value)}
                </p>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
