import { ArrowDownLeft, CreditCard } from 'lucide-react'
import { Badge } from '@/Components/ui'
import { formatCurrencyBRL } from '@/Lib/formatters'
import { transactionValue } from '@/Lib/statement'

const STATUS = {
  paid: { label: 'Pago', tone: 'success' },
  overdue: { label: 'Vencido', tone: 'danger' },
  unpaid: { label: 'Em aberto', tone: 'neutral' },
}

export default function ExtratoTransactionRow({ transaction: tx, onSelect }) {
  const status = STATUS[tx.status] ?? STATUS.unpaid
  const Icon = tx.type === 'credit' ? CreditCard : ArrowDownLeft
  const details = [
    tx.type === 'credit' ? tx.bank_name ?? 'Crédito' : 'Débito',
    tx.category_name,
    tx.total_installments > 1 && (tx.current_installment > 0
      ? `${tx.current_installment} de ${tx.total_installments} parcelas pagas`
      : `em ${tx.total_installments} parcelas`),
    tx.is_recurring && 'recorrente',
  ].filter(Boolean)

  return (
    <button type="button" onClick={() => onSelect(tx)} className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left hover:bg-surface-sunken">
      <span className="icon-chip"><Icon aria-hidden="true" /></span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-medium text-content-primary">{tx.title}</span>
        <span className="block truncate text-xs text-content-muted">{details.join(', ')}</span>
      </span>
      <span className="flex shrink-0 flex-col items-end gap-1">
        <span className="text-sm font-semibold tabular-nums text-content-primary">{formatCurrencyBRL(transactionValue(tx))}</span>
        <Badge tone={status.tone}>{status.label}</Badge>
      </span>
    </button>
  )
}
