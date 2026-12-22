import { useState } from 'react'
import { Button, Card } from '@/Components/ui'
import { formatCurrencyBRL } from '@/Lib/formatters'
import { getIconEmoji } from '@/Utils/categoryIcons'

const VISIBLE = 5

/** Gastos agrupados (por categoria ou por cartão, nesta e em outras telas), do maior para o menor. */
export default function ReportsGroupBreakdown({ title, items = [], total = 0, unit = ['lançamento', 'lançamentos'] }) {
  const [showAll, setShowAll] = useState(false)
  const shown = showAll ? items : items.slice(0, VISIBLE)
  const max = items[0]?.total || 1

  return (
    <Card title={title}>
      <ul className="space-y-4">
        {shown.map((item) => (
          <li key={item.name}>
            <div className="flex items-baseline justify-between gap-3">
              <span className="min-w-0 truncate text-sm font-medium text-content-primary">
                {item.icon && <span aria-hidden="true" className="mr-1.5">{getIconEmoji(item.icon)}</span>}
                {item.name}
              </span>
              <span className="shrink-0 text-sm font-semibold tabular-nums text-content-primary">{formatCurrencyBRL(item.total)}</span>
            </div>
            <div aria-hidden="true" className="mt-1.5 h-2 overflow-hidden rounded-full bg-surface-sunken">
              <div className="h-full rounded-full bg-theme-accent" style={{ width: `${(item.total / max) * 100}%`, ...(item.color && { backgroundColor: item.color }) }} />
            </div>
            <p className="mt-1 text-xs text-content-muted">
              {total > 0 ? `${((item.total / total) * 100).toLocaleString('pt-BR', { maximumFractionDigits: 1 })}% do total, ` : ''}
              {item.count} {item.count === 1 ? unit[0] : unit[1]}
              {item.pending > 0 ? `, ${item.pending} a pagar` : ''}
            </p>
          </li>
        ))}
      </ul>
      {items.length > VISIBLE && (
        <Button variant="ghost" size="sm" className="mt-3" aria-expanded={showAll} onClick={() => setShowAll((value) => !value)}>
          {showAll ? 'Mostrar menos' : `Ver mais ${items.length - VISIBLE}`}
        </Button>
      )}
    </Card>
  )
}
