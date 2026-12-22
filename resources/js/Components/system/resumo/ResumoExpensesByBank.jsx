import React, { useState } from 'react'
import { Landmark, ChevronDown, ChevronUp } from 'lucide-react'
import { formatCurrencyBRL } from '@/Lib/formatters'
import ScrollArea from '@/Components/common/ScrollArea'
import CategoryBadge from '@/Components/common/CategoryBadge'

export default function ResumoExpensesByBank({ banks = [] }) {
  const [expandedBank, setExpandedBank] = useState(null)

  const toggleBank = (bankUserId) => {
    setExpandedBank(prev => prev === bankUserId ? null : bankUserId)
  }

  const totalAll = banks.reduce((acc, b) => acc + (b.total || 0), 0)

  return (
    <div className="surface-card relative overflow-hidden p-4 sm:p-5 h-full flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm sm:text-base font-semibold text-content-primary flex items-center gap-2">
          <Landmark className="w-4 h-4 sm:w-5 sm:h-5 text-info-strong" />
          Despesas por Banco (Débito)
        </h2>
        <span className="text-xs sm:text-sm font-bold text-info-strong">
          {formatCurrencyBRL(totalAll)}
        </span>
      </div>

      {banks.length === 0 ? (
        <div className="flex-1 flex items-center justify-center py-8">
          <p className="text-sm text-content-muted">Nenhuma despesa no débito</p>
        </div>
      ) : (
        <ScrollArea maxHeightClassName="max-h-[400px]" className="flex-1 space-y-3 pr-1">
          {banks.map(bank => {
            const isExpanded = expandedBank === bank.bank_user_id
            const key = bank.bank_user_id ?? 'no-bank'

            return (
              <div
                key={key}
                className="rounded-xl border border-line overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => toggleBank(bank.bank_user_id)}
                  className="w-full flex items-center justify-between px-4 py-3 hover:bg-surface-sunken transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-info-soft">
                      <Landmark className="w-4 h-4 text-info-strong" />
                    </div>
                    <div className="text-left">
                      <p className="text-sm font-medium text-content-primary">
                        {bank.bank_name}
                      </p>
                      <p className="text-xs text-content-muted">
                        {bank.count} transação{bank.count !== 1 ? 'ões' : ''}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-content-primary">
                      {formatCurrencyBRL(bank.total)}
                    </span>
                    {isExpanded
                      ? <ChevronUp className="w-4 h-4 text-content-muted" />
                      : <ChevronDown className="w-4 h-4 text-content-muted" />
                    }
                  </div>
                </button>

                {isExpanded && (
                  <div className="border-t border-line px-3 py-2 space-y-1.5 bg-surface-sunken">
                    {bank.transactions.map((t, idx) => (
                      <div
                        key={t.id ?? idx}
                        className="flex items-center justify-between rounded-lg px-3 py-2"
                      >
                        <div className="flex items-center gap-2 min-w-0 flex-1">
                          <div className="min-w-0">
                            <p className="text-xs sm:text-sm font-medium text-content-primary truncate">
                              {t.title}
                            </p>
                            <div className="flex items-center gap-1.5 mt-0.5">
                              {t.category_name && (
                                <CategoryBadge
                                  name={t.category_name}
                                  icon={t.category_icon}
                                  color={t.category_color}
                                  size="sm"
                                />
                              )}
                              {t.date && (
                                <span className="text-xs text-content-muted">{t.date}</span>
                              )}
                              {t.is_recurring && (
                                <span className="text-xs px-1.5 py-0.5 rounded-full bg-info-soft text-info-strong font-medium">
                                  Recorrente
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                        <span className="text-xs sm:text-sm font-semibold text-content-primary flex-shrink-0 ml-2">
                          {formatCurrencyBRL(t.amount)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </ScrollArea>
      )}
    </div>
  )
}
