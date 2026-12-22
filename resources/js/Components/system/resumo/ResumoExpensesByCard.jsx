import React, { useState } from 'react'
import { CreditCard, ChevronDown, ChevronUp } from 'lucide-react'
import { formatCurrencyBRL } from '@/Lib/formatters'
import ScrollArea from '@/Components/common/ScrollArea'
import CategoryBadge from '@/Components/common/CategoryBadge'

export default function ResumoExpensesByCard({ cards = [] }) {
  const [expandedCard, setExpandedCard] = useState(null)

  const toggleCard = (bankUserId) => {
    setExpandedCard(prev => prev === bankUserId ? null : bankUserId)
  }

  const totalAll = cards.reduce((acc, c) => acc + (c.total || 0), 0)

  return (
    <div className="surface-card relative overflow-hidden p-4 sm:p-5 h-full flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm sm:text-base font-semibold text-content-primary flex items-center gap-2">
          <CreditCard className="w-4 h-4 sm:w-5 sm:h-5 text-theme-accent" />
          Despesas por Cartão
        </h2>
        <span className="text-xs sm:text-sm font-bold text-theme-accent">
          {formatCurrencyBRL(totalAll)}
        </span>
      </div>

      {cards.length === 0 ? (
        <div className="flex-1 flex items-center justify-center py-8">
          <p className="text-sm text-content-muted">Nenhuma despesa no crédito</p>
        </div>
      ) : (
        <ScrollArea maxHeightClassName="max-h-[400px]" className="flex-1 space-y-3 pr-1">
          {cards.map(card => {
            const isExpanded = expandedCard === card.bank_user_id

            return (
              <div
                key={card.bank_user_id}
                className="rounded-xl border border-line overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => toggleCard(card.bank_user_id)}
                  className="w-full flex items-center justify-between px-4 py-3 hover:bg-surface-sunken transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-theme-accent-soft">
                      <CreditCard className="w-4 h-4 text-theme-accent" />
                    </div>
                    <div className="text-left">
                      <p className="text-sm font-medium text-content-primary">
                        {card.card_name}
                      </p>
                      <p className="text-xs text-content-muted">
                        {card.count} transação{card.count !== 1 ? 'ões' : ''}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-content-primary">
                      {formatCurrencyBRL(card.total)}
                    </span>
                    {isExpanded
                      ? <ChevronUp className="w-4 h-4 text-content-muted" />
                      : <ChevronDown className="w-4 h-4 text-content-muted" />
                    }
                  </div>
                </button>

                {isExpanded && (
                  <div className="border-t border-line px-3 py-2 space-y-1.5 bg-surface-sunken">
                    {card.transactions.map((t, idx) => (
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
                              {t.installments && (
                                <span className="text-xs px-1.5 py-0.5 rounded-full bg-warning-soft text-warning-strong font-medium">
                                  {t.installments}
                                </span>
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
