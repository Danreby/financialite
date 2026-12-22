import { ArrowDown, ArrowUp, Minus } from 'lucide-react'
import { Card } from '@/Components/ui'
import { formatCurrencyBRL } from '@/Lib/formatters'

function Delta({ current, previous }) {
  if (!previous) return null
  const change = ((current - previous) / previous) * 100
  const Icon = change > 0 ? ArrowUp : change < 0 ? ArrowDown : Minus
  const tone = change > 0 ? 'text-danger-strong' : change < 0 ? 'text-success-strong' : 'text-content-muted'

  return (
    <span className={`inline-flex items-center gap-1 text-xs font-semibold tabular-nums ${tone}`}>
      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      {change === 0 ? 'Igual' : `${Math.abs(change).toLocaleString('pt-BR', { maximumFractionDigits: 1 })}% ${change > 0 ? 'a mais' : 'a menos'}`}
    </span>
  )
}

/** Os dois últimos meses já iniciados, lado a lado. */
export default function ReportsMonthComparison({ months = [], currentMonth }) {
  const [previous, current] = months.filter((month) => month.key <= currentMonth).slice(-2)
  if (!previous || !current) return null

  return (
    <Card title="Comparativo de meses" subtitle={`${previous.label} e ${current.label}`}>
      <dl className="grid gap-4 sm:grid-cols-3">
        {[['Total', 'total'], ['Débito', 'debit'], ['Crédito', 'credit']].map(([label, key]) => (
          <div key={key}>
            <dt className="text-sm text-content-muted">{label}</dt>
            <dd className="mt-0.5 text-lg font-semibold tabular-nums text-content-primary">{formatCurrencyBRL(current[key])}</dd>
            <dd className="text-xs text-content-muted">Antes: {formatCurrencyBRL(previous[key])}</dd>
            <dd className="mt-1"><Delta current={current[key]} previous={previous[key]} /></dd>
          </div>
        ))}
      </dl>
    </Card>
  )
}
