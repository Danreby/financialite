import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { formatCurrencyBRL } from '@/Lib/formatters'
import { currentMonthKey, monthLabel } from '@/Lib/months'

/** Partes da barra, na ordem em que aparecem. */
export const PARTS = [
  { key: 'card', label: 'Cartão e débito', className: 'bg-info', value: ({ totals }) => totals.installments + totals.recurring + totals.debit },
  { key: 'bills', label: 'Contas a pagar', className: 'bg-warning', value: ({ totals }) => totals.bills },
  { key: 'simulated', label: 'Simulado', className: 'bg-theme-accent', value: ({ simulated }) => simulated },
]

const KINDS = [
  { key: 'installments', label: 'Compras no cartão' },
  { key: 'recurring', label: 'Recorrentes' },
  { key: 'bills', label: 'Contas a pagar' },
  { key: 'simulated', label: 'Simulações' },
]

export default function ProjectionMonthRow({ month, max }) {
  const [open, setOpen] = useState(false)
  const panelId = `projecao-${month.month}`
  const hasDetails = month.items.length > 0 || month.totals.debit > 0

  return (
    <li>
      <button
        type="button"
        disabled={!hasDetails}
        aria-expanded={hasDetails ? open : undefined}
        aria-controls={hasDetails ? panelId : undefined}
        onClick={() => setOpen((value) => !value)}
        className="w-full rounded-chip px-2 py-3 text-left transition-colors enabled:hover:bg-surface-sunken focus-visible:-outline-offset-2"
      >
        <span className="flex items-baseline justify-between gap-3">
          <span className="text-sm font-medium text-content-primary">
            {monthLabel(month.month)}
            {month.month === currentMonthKey() && <span className="ml-2 text-xs font-normal text-content-muted">mês atual</span>}
          </span>
          <span className="flex items-center gap-2">
            <span className="text-sm font-semibold tabular-nums text-content-primary">{formatCurrencyBRL(month.total)}</span>
            <ChevronDown aria-hidden="true" className={`h-4 w-4 text-content-muted transition-transform ${open ? 'rotate-180' : ''} ${hasDetails ? '' : 'invisible'}`} />
          </span>
        </span>
        <span aria-hidden="true" className="mt-2 flex h-2.5 gap-0.5 overflow-hidden rounded-full bg-surface-sunken">
          {PARTS.map((part) => {
            const value = part.value(month)
            return value > 0 && <span key={part.key} className={`${part.className} h-full first:rounded-l-full`} style={{ width: `${(value / max) * 100}%` }} />
          })}
        </span>
        {(month.simulated > 0 || month.variable_bills > 0) && (
          <span className="mt-1.5 block text-xs text-content-muted">
            {[
              month.simulated > 0 && `${formatCurrencyBRL(month.committed)} sem as simulações`,
              month.variable_bills > 0 && `${month.variable_bills} ${month.variable_bills === 1 ? 'conta de valor variável' : 'contas de valor variável'} fora da soma`,
            ].filter(Boolean).join(' · ')}
          </span>
        )}
      </button>

      {open && hasDetails && (
        <div id={panelId} className="mb-3 grid gap-x-8 gap-y-4 rounded-chip bg-surface-sunken p-4 sm:grid-cols-2">
          {month.totals.debit > 0 && (
            <p className="flex justify-between gap-3 text-sm text-content-secondary sm:col-span-2">
              Já gasto no débito neste mês
              <span className="font-medium tabular-nums text-content-primary">{formatCurrencyBRL(month.totals.debit)}</span>
            </p>
          )}
          {KINDS.map((kind) => {
            const items = month.items.filter((item) => item.kind === kind.key)
            if (items.length === 0) return null
            return (
              <section key={kind.key}>
                <h3 className="text-xs font-semibold text-content-muted">{kind.label}</h3>
                <ul className="mt-1.5 space-y-1.5">
                  {items.map((item) => (
                    <li key={item.id} className="flex justify-between gap-3 text-sm">
                      <span className="min-w-0 truncate text-content-secondary">{item.title}</span>
                      <span className="shrink-0 font-medium tabular-nums text-content-primary">{item.amount === null ? 'valor variável' : formatCurrencyBRL(item.amount)}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )
          })}
        </div>
      )}
    </li>
  )
}
