import { ArrowDownRight, ArrowUpRight, Minus } from 'lucide-react'
import { Card } from '@/Components/ui'
import { formatCurrencyBRL } from '@/Lib/formatters'
import { getIconEmoji } from '@/Utils/categoryIcons'

function Difference({ item }) {
  if (item.diff === 0) return <span className="inline-flex items-center gap-1 text-content-muted"><Minus aria-hidden="true" className="h-3.5 w-3.5" />na média</span>
  const above = item.diff > 0
  const Icon = above ? ArrowUpRight : ArrowDownRight
  return (
    <span className={`inline-flex items-center gap-0.5 font-semibold tabular-nums ${above ? 'text-danger-strong' : 'text-success-strong'}`}>
      <Icon aria-hidden="true" className="h-3.5 w-3.5" />
      {Math.abs(item.diff_percent).toLocaleString('pt-BR')}% {above ? 'acima' : 'abaixo'}
    </span>
  )
}

export default function ResumoCategoryAverages({ averages = [] }) {
  return (
    <Card title="Este mês e a sua média" subtitle="Média dos últimos 4 meses em cada categoria">
      {averages.length === 0 ? (
        <p className="py-6 text-center text-sm text-content-muted">Ainda não há meses suficientes para calcular a média.</p>
      ) : (
        <ul className="grid grid-cols-1 gap-x-8 sm:grid-cols-2 xl:grid-cols-3">
          {averages.map((item, index) => (
            <li key={item.category_id ?? index} className="flex items-center justify-between gap-3 border-b border-line py-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-content-primary">
                  {item.category_icon && <span aria-hidden="true" className="mr-1.5">{getIconEmoji(item.category_icon)}</span>}
                  {item.category_name}
                </p>
                <p className="text-xs text-content-muted">média de {formatCurrencyBRL(item.average)}</p>
              </div>
              <div className="shrink-0 text-right">
                <p className="text-sm font-semibold tabular-nums text-content-primary">{formatCurrencyBRL(item.current_total)}</p>
                <p className="text-xs"><Difference item={item} /></p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}
