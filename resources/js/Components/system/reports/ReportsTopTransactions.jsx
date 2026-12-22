import { Card } from '@/Components/ui'
import { formatCurrencyBRL } from '@/Lib/formatters'

export default function ReportsTopTransactions({ transactions = [], onSelect }) {
  return (
    <Card title="Maiores lançamentos">
      <ol className="-mx-2 divide-y divide-line">
        {transactions.map((tx) => (
          <li key={`${tx.key}-${tx.display_installment ?? 0}`}>
            <button type="button" onClick={() => onSelect(tx)} className="flex min-h-[44px] w-full items-center justify-between gap-3 rounded-lg px-2 py-2.5 text-left hover:bg-surface-sunken">
              <span className="min-w-0">
                <span className="block truncate text-sm font-medium text-content-primary">{tx.title}</span>
                <span className="block truncate text-xs text-content-muted">
                  {[tx.category_name ?? 'Sem categoria', tx.invoice_month_label, tx.total_installments > 1 && tx.display_installment ? `parcela ${tx.display_installment} de ${tx.total_installments}` : null].filter(Boolean).join(', ')}
                </span>
              </span>
              <span className="shrink-0 text-sm font-semibold tabular-nums text-content-primary">{formatCurrencyBRL(tx.value)}</span>
            </button>
          </li>
        ))}
      </ol>
    </Card>
  )
}
