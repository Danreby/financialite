import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { Card } from '@/Components/ui'
import { formatCurrencyBRL } from '@/Lib/formatters'

/** Despesas por cartão ou por banco: cada linha abre as transações dela. */
export default function ResumoExpensesByAccount({ title, items = [], nameKey, icon: Icon, emptyText }) {
  const [open, setOpen] = useState(null)
  const total = items.reduce((sum, item) => sum + Number(item.total || 0), 0)

  return (
    <Card title={title} actions={<span className="text-sm font-semibold tabular-nums text-content-primary">{formatCurrencyBRL(total)}</span>} className="h-full">
      {items.length === 0 ? (
        <p className="py-6 text-center text-sm text-content-muted">{emptyText}</p>
      ) : (
        <ul className="space-y-2">
          {items.map((item) => {
            const key = String(item.bank_user_id ?? 'sem-conta')
            const expanded = open === key
            const panelId = `${nameKey}-${key}`
            return (
              <li key={key} className="overflow-hidden rounded-chip border border-line">
                <button
                  type="button"
                  aria-expanded={expanded}
                  aria-controls={panelId}
                  onClick={() => setOpen(expanded ? null : key)}
                  className="flex w-full items-center gap-3 p-3 text-left transition-colors hover:bg-surface-sunken focus-visible:-outline-offset-2"
                >
                  <span className="icon-chip"><Icon aria-hidden="true" /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-content-primary">{item[nameKey]}</span>
                    <span className="block text-xs text-content-muted">{item.count} {item.count === 1 ? 'transação' : 'transações'}</span>
                  </span>
                  <span className="shrink-0 text-sm font-semibold tabular-nums text-content-primary">{formatCurrencyBRL(item.total)}</span>
                  <ChevronDown aria-hidden="true" className={`h-4 w-4 shrink-0 text-content-muted transition-transform ${expanded ? 'rotate-180' : ''}`} />
                </button>
                {expanded && (
                  <ul id={panelId} className="divide-y divide-line border-t border-line bg-surface-sunken px-3">
                    {item.transactions.map((transaction, index) => (
                      <li key={transaction.id ?? index} className="flex items-center justify-between gap-3 py-2.5">
                        <div className="min-w-0">
                          <p className="truncate text-sm text-content-primary">{transaction.title}</p>
                          <p className="truncate text-xs text-content-muted">
                            {[transaction.date, transaction.category_name, transaction.installments && `parcela ${transaction.installments}`, transaction.is_recurring && 'recorrente'].filter(Boolean).join(' · ')}
                          </p>
                        </div>
                        <span className="shrink-0 text-sm font-medium tabular-nums text-content-primary">{formatCurrencyBRL(transaction.amount)}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </Card>
  )
}
