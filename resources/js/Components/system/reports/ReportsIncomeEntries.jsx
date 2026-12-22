import { Card } from '@/Components/ui'
import { formatCurrencyBRL } from '@/Lib/formatters'

const formatDate = (iso) => iso?.split('-').reverse().join('/')

/** Entradas avulsas (Pix, freelance etc.) do período filtrado. */
export default function ReportsIncomeEntries({ entries = [] }) {
  if (entries.length === 0) return null
  const total = entries.reduce((sum, entry) => sum + entry.amount, 0)

  return (
    <Card title="Entradas avulsas" subtitle={`${formatCurrencyBRL(total)} em ${entries.length} ${entries.length === 1 ? 'entrada' : 'entradas'}`}>
      <ul className="max-h-80 divide-y divide-line overflow-y-auto scrollbar-custom">
        {entries.map((entry) => (
          <li key={entry.id} className="flex items-center justify-between gap-3 py-2.5">
            <span className="min-w-0">
              <span className="block truncate text-sm font-medium text-content-primary">{entry.title}</span>
              <span className="block truncate text-xs text-content-muted">{[entry.type_label, formatDate(entry.received_at), entry.description].filter(Boolean).join(', ')}</span>
            </span>
            <span className="shrink-0 text-sm font-semibold tabular-nums text-success-strong">{formatCurrencyBRL(entry.amount)}</span>
          </li>
        ))}
      </ul>
    </Card>
  )
}
