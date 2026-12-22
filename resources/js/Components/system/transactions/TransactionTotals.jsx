import { ArrowDownLeft, CreditCard } from 'lucide-react'
import { formatCurrencyBRL } from '@/Lib/formatters'

function Part({ icon: Icon, label, value, count }) {
  return (
    <div className="flex min-w-0 items-center gap-3 p-4">
      <span className="icon-chip hidden sm:inline-flex"><Icon aria-hidden="true" /></span>
      <div className="min-w-0">
        <p className="text-sm text-content-muted">{label}</p>
        <p className="font-semibold tabular-nums text-content-primary">{formatCurrencyBRL(value)}</p>
        <p className="text-xs text-content-muted">{count} {count === 1 ? 'transação' : 'transações'}</p>
      </div>
    </div>
  )
}

/** Total do filtro atual, dividido entre débito e crédito. */
export default function TransactionTotals({ totals }) {
  const creditShare = totals.sum > 0 ? Math.round((totals.credit / totals.sum) * 100) : 0

  return (
    <section aria-label="Total dos filtros" className="surface-card grid grid-cols-2 overflow-hidden lg:grid-cols-[1.4fr_1fr_1fr] lg:divide-x lg:divide-line">
      <div className="col-span-2 p-4 sm:p-5 lg:col-span-1">
        <p className="text-sm text-content-muted">Total gasto</p>
        <p className="mt-0.5 text-2xl font-semibold tabular-nums tracking-tight text-content-primary">{formatCurrencyBRL(totals.sum)}</p>
        {totals.debit > 0 && totals.credit > 0 && (
          <div className="mt-3">
            <div className="flex h-2 gap-0.5 overflow-hidden rounded-full bg-surface-sunken" aria-hidden="true">
              <span className="bg-theme-accent" style={{ width: `${creditShare}%` }} />
              <span className="flex-1 bg-content-subtle" />
            </div>
            <p className="mt-1.5 text-xs text-content-muted">{creditShare}% no crédito, {100 - creditShare}% no débito</p>
          </div>
        )}
      </div>
      <Part icon={CreditCard} label="Crédito" value={totals.credit} count={totals.creditCount} />
      <Part icon={ArrowDownLeft} label="Débito" value={totals.debit} count={totals.debitCount} />
    </section>
  )
}
