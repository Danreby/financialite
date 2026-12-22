import { formatCurrencyBRL } from '@/Lib/formatters'
import { LedgerTypeIcon } from '@/Utils/bankLedgerIcons'

const dateTime = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })

/** Um lançamento do extrato bancário. Mostra o saldo resultante quando `showBalance`. */
export default function LedgerRow({ entry, showBalance = false }) {
  const incoming = Number(entry.amount) >= 0
  const details = [entry.bank_name, entry.description && entry.type_label, entry.created_at && dateTime.format(new Date(entry.created_at))].filter(Boolean)

  return (
    <li className="flex items-center gap-3 py-3">
      <span className="icon-chip"><LedgerTypeIcon type={entry.type} /></span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-content-primary">{entry.description || entry.type_label}</p>
        <p className="truncate text-xs text-content-muted">{details.join(', ')}</p>
      </div>
      <div className="shrink-0 text-right">
        <p className={`text-sm font-semibold tabular-nums ${incoming ? 'text-success-strong' : 'text-content-primary'}`}>
          {incoming ? '+' : ''}{formatCurrencyBRL(entry.amount)}
        </p>
        {showBalance && <p className="text-xs tabular-nums text-content-muted">Saldo {formatCurrencyBRL(entry.balance_after)}</p>}
      </div>
    </li>
  )
}
