import ExtratoTransactionRow from './ExtratoTransactionRow'
import { formatCurrencyBRL } from '@/Lib/formatters'
import { transactionValue } from '@/Lib/statement'

export default function ExtratoDayGroup({ group, onSelectTransaction }) {
  // Soma do que está listado; o `day_total` da API conta só o que já foi pago.
  const total = (group.transactions ?? []).reduce((sum, tx) => sum + transactionValue(tx), 0)

  return (
    <section>
      <h3 className="flex items-center justify-between gap-3 rounded-lg bg-surface-sunken px-3 py-2 text-xs font-semibold text-content-secondary">
        <span>{group.label}</span>
        <span className="tabular-nums">{formatCurrencyBRL(total)}</span>
      </h3>
      <ul className="divide-y divide-line">
        {(group.transactions ?? []).map((tx, index) => (
          <li key={`${tx.id}-${index}`}><ExtratoTransactionRow transaction={tx} onSelect={onSelectTransaction} /></li>
        ))}
      </ul>
    </section>
  )
}
