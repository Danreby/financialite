import { Landmark, ReceiptText, SlidersHorizontal, Trash2 } from 'lucide-react'
import Sparkline from '@/Components/common/Sparkline'
import { Button, MoneyText } from '@/Components/ui'
import { formatCurrencyBRL } from '@/Lib/formatters'

export default function BankAccountCard({ account, onStatement, onAdjust, onDelete }) {
  const name = account.bank_name

  return (
    <li className="surface-card flex flex-col p-5">
      <div className="flex items-center gap-3">
        <span className="icon-chip icon-chip-accent"><Landmark aria-hidden="true" /></span>
        <h3 className="min-w-0 flex-1 truncate text-sm font-semibold text-content-primary">{name}</h3>
        <Button variant="ghost" size="sm" iconOnly icon={Trash2} aria-label={`Excluir a conta ${name}`} title="Excluir" onClick={() => onDelete(account)} />
      </div>

      <p className={`mt-4 text-2xl font-semibold tabular-nums ${account.balance < 0 ? 'text-danger-strong' : 'text-content-primary'}`}>
        <MoneyText value={account.balance} />
      </p>
      <p className="mt-1 text-xs text-content-muted">
        {account.income_count > 0
          ? `${account.income_count} ${account.income_count === 1 ? 'receita vinculada' : 'receitas vinculadas'}, ${formatCurrencyBRL(account.income_total)} por mês`
          : 'Nenhuma receita vinculada'}
      </p>
      {account.trend?.length > 1 && <div className="mt-3"><Sparkline data={account.trend} /></div>}

      <div className="mt-auto flex flex-wrap gap-2 pt-4">
        <Button variant="secondary" size="sm" icon={ReceiptText} aria-label={`Extrato de ${name}`} onClick={() => onStatement(account)}>Extrato</Button>
        <Button variant="secondary" size="sm" icon={SlidersHorizontal} aria-label={`Ajustar saldo de ${name}`} onClick={() => onAdjust(account)}>Ajustar saldo</Button>
      </div>
    </li>
  )
}
