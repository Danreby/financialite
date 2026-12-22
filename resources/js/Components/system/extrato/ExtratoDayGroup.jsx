import ExtratoTransactionRow from './ExtratoTransactionRow'
import { formatCurrencyBRL } from '@/Lib/formatters'

export default function ExtratoDayGroup({ group, onSelectTransaction }) {
  return (
    <section>
      <h3 className="flex items-center justify-between gap-3 rounded-lg bg-surface-sunken px-3 py-2 text-xs font-semibold text-content-secondary">
        <span>{group.label}</span>
        <span className="tabular-nums">{formatCurrencyBRL(group.day_total)}</span>
      </h3>
      <ul className="divide-y divide-line">
        {(group.transactions ?? []).map((tx, index) => (
          <li key={`${tx.id}-${index}`}><ExtratoTransactionRow transaction={tx} onSelect={onSelectTransaction} /></li>
        ))}
      </ul>
    </section>
  )
}
