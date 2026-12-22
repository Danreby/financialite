import React from 'react'
import { DollarSign } from 'lucide-react'
import { formatCurrencyBRL } from '@/Lib/formatters'
import ScrollArea from '@/Components/common/ScrollArea'

const TYPE_CONFIG = {
  salary:     { icon: '💼', label: 'Salário' },
  freelance:  { icon: '💻', label: 'Freelance' },
  investment: { icon: '📈', label: 'Investimento' },
  rental:     { icon: '🏠', label: 'Aluguel' },
  benefit:    { icon: '🎁', label: 'Benefício' },
  pix:        { icon: '⚡', label: 'Pix' },
  other:      { icon: '💰', label: 'Outro' },
}

export default function ResumoIncomeSection({ incomes = [] }) {
  const totalIncome = incomes.reduce((acc, i) => acc + (i.amount || 0), 0)

  return (
    <div className="surface-card relative overflow-hidden p-4 sm:p-5 h-full flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm sm:text-base font-semibold text-content-primary flex items-center gap-2">
          <DollarSign className="w-4 h-4 sm:w-5 sm:h-5 text-success-strong" />
          Receitas do Mês
        </h2>
        <span className="text-xs sm:text-sm font-bold text-success-strong">
          {formatCurrencyBRL(totalIncome)}
        </span>
      </div>

      {incomes.length === 0 ? (
        <div className="flex-1 flex items-center justify-center py-8">
          <p className="text-sm text-content-muted">Nenhuma receita registrada</p>
        </div>
      ) : (
        <ScrollArea maxHeightClassName="max-h-[320px]" className="flex-1 space-y-2 pr-1">
          {incomes.map((income, idx) => {
            const config = TYPE_CONFIG[income.type] || TYPE_CONFIG.other
            return (
              <div
                key={income.id ?? idx}
                className="flex items-center gap-3 rounded-xl px-3 py-2.5 bg-surface-sunken hover:bg-surface-sunken transition-colors"
              >
                <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-success-soft text-lg">
                  {config.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-content-primary truncate">
                    {income.title}
                  </p>
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-0.5">
                    <span className="text-xs text-content-muted">
                      {income.type_label}
                    </span>
                    {income.payment_day_label && (
                      <>
                        <span className="text-content-muted">·</span>
                        <span className="text-xs text-content-muted">
                          {income.payment_day_label}
                        </span>
                      </>
                    )}
                    {(income.bank_name || income.bank_account_name) && (
                      <>
                        <span className="text-content-muted">·</span>
                        <span className="text-xs text-content-muted">
                          🏦 {income.bank_name || income.bank_account_name}
                        </span>
                      </>
                    )}
                    {!income.is_recurring && (
                      <span className="ml-1 rounded-full bg-info-soft px-1.5 py-0.5 text-xs font-semibold text-info-strong">
                        Avulsa
                      </span>
                    )}
                  </div>
                </div>
                <span className="text-sm font-bold text-success-strong flex-shrink-0">
                  {formatCurrencyBRL(income.amount)}
                </span>
              </div>
            )
          })}
        </ScrollArea>
      )}
    </div>
  )
}
