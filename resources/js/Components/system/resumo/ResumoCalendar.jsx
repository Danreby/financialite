import { useMemo, useState } from 'react'
import { Card } from '@/Components/ui'
import { formatCurrencyBRL } from '@/Lib/formatters'
import { toISODate } from '@/Lib/dates'

const WEEKDAYS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']
const compact = new Intl.NumberFormat('pt-BR', { notation: 'compact', maximumFractionDigits: 1 })
const longDate = (date) => new Date(`${date}T00:00:00`).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })

/** Quanto mais gasto no dia, mais forte a cor da paleta (12% a 45%). */
const heat = (total, max) => `color-mix(in srgb, var(--theme-accent) ${Math.round(12 + (max > 0 ? total / max : 0) * 33)}%, transparent)`

export default function ResumoCalendar({ days = [] }) {
  const [selected, setSelected] = useState(null)
  const max = useMemo(() => days.reduce((top, day) => Math.max(top, day.total || 0), 0), [days])
  const today = toISODate()
  const day = days.find((item) => item.date === selected)

  return (
    <Card title="Calendário de gastos" subtitle="Cor mais forte, dia mais caro. Escolha um dia para ver as compras.">
      <div aria-hidden="true" className="grid grid-cols-7 pb-2 text-center text-xs font-medium text-content-muted">
        {WEEKDAYS.map((label) => <span key={label}>{label}</span>)}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {days.map((item, index) => {
          const style = { ...(index === 0 && { gridColumnStart: item.weekday + 1 }), ...(item.count > 0 && { backgroundColor: heat(item.total, max) }) }
          const base = `flex h-12 flex-col items-center justify-center rounded-chip text-sm sm:h-14 ${item.date === today ? 'ring-1 ring-inset ring-theme-accent' : ''}`
          if (!item.count) return <span key={item.date} style={style} className={`${base} text-content-muted`}>{item.day}</span>
          return (
            <button
              key={item.date}
              type="button"
              style={style}
              aria-pressed={selected === item.date}
              aria-label={`${longDate(item.date)}: ${formatCurrencyBRL(item.total)} em ${item.count} ${item.count === 1 ? 'transação' : 'transações'}`}
              onClick={() => setSelected(selected === item.date ? null : item.date)}
              className={`${base} font-semibold text-content-primary transition-shadow hover:ring-1 hover:ring-line-strong ${selected === item.date ? '!ring-2 !ring-theme-accent' : ''}`}
            >
              {item.day}
              <span className="hidden text-[11px] font-medium leading-tight tabular-nums text-content-secondary sm:block">{compact.format(item.total < 1000 ? Math.round(item.total) : item.total)}</span>
            </button>
          )
        })}
      </div>

      {day && (
        <section aria-live="polite" className="mt-5 border-t border-line pt-4">
          <div className="flex items-baseline justify-between gap-3">
            <h3 className="text-sm font-semibold text-content-primary first-letter:uppercase">{longDate(day.date)}</h3>
            <span className="text-sm font-semibold tabular-nums text-content-primary">{formatCurrencyBRL(day.total)}</span>
          </div>
          <ul className="mt-2 divide-y divide-line">
            {day.transactions.map((transaction, index) => (
              <li key={transaction.id ?? index} className="flex items-center justify-between gap-3 py-2.5">
                <div className="min-w-0">
                  <p className="truncate text-sm text-content-primary">{transaction.title}</p>
                  <p className="truncate text-xs text-content-muted">
                    {[transaction.category_name, transaction.bank_name, transaction.type === 'credit' ? 'crédito' : 'débito'].filter(Boolean).join(' · ')}
                  </p>
                </div>
                <span className="shrink-0 text-sm font-medium tabular-nums text-content-primary">{formatCurrencyBRL(transaction.amount)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </Card>
  )
}
