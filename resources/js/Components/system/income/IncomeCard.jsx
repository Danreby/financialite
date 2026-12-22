import { Pencil, Trash2 } from 'lucide-react'
import { Badge, Button, Switch } from '@/Components/ui'
import { incomeType } from '@/Constants/incomeTypes'
import { formatCurrencyBRL } from '@/Lib/formatters'

const receivedOn = (value) => new Date(`${value.slice(0, 10)}T00:00:00`).toLocaleDateString('pt-BR')

/** Uma fonte de renda (mensal) ou uma entrada avulsa. */
export default function IncomeCard({ income, busy = false, onEdit, onToggle, onToggleAutoDeposit, onDelete }) {
  const Icon = incomeType(income.type).icon
  const recurring = income.is_recurring !== false
  const when = recurring ? income.payment_day_label : income.received_at && `recebida em ${receivedOn(income.received_at)}`
  const details = [income.type_label, when, income.bank_account_name || income.bank_name].filter(Boolean)

  return (
    <li className="flex flex-col rounded-chip border border-line bg-surface-raised p-4">
      <div className="flex items-start gap-3">
        <span className="icon-chip"><Icon aria-hidden="true" /></span>
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-sm font-semibold text-content-primary">{income.title}</h3>
          <p className="mt-0.5 text-xs text-content-muted">{details.join(' · ')}</p>
          {income.description && <p className="mt-1 truncate text-xs text-content-muted">{income.description}</p>}
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1">
          <span className={`text-sm font-semibold tabular-nums ${income.is_active ? 'text-success-strong' : 'text-content-muted'}`}>{formatCurrencyBRL(income.amount)}</span>
          {!recurring && <Badge tone="info">Avulsa</Badge>}
          {!income.is_active && <Badge>Inativa</Badge>}
        </div>
      </div>

      {recurring && (
        <Switch
          className="mt-4 border-t border-line pt-3"
          label="Depósito automático"
          description={income.bank_account_name ? `Entra em ${income.bank_account_name} no dia do pagamento.` : 'Só funciona com uma conta bancária ligada.'}
          checked={income.auto_deposit !== false}
          disabled={busy}
          onChange={() => onToggleAutoDeposit(income)}
        />
      )}

      <div className="mt-auto flex items-center justify-end gap-1 pt-3">
        <Button variant="ghost" size="sm" disabled={busy} onClick={() => onToggle(income)}>{income.is_active ? 'Desativar' : 'Ativar'}</Button>
        <Button variant="ghost" size="sm" iconOnly icon={Pencil} aria-label={`Editar ${income.title}`} title="Editar" onClick={() => onEdit(income)} />
        <Button variant="ghost" size="sm" iconOnly icon={Trash2} aria-label={`Excluir ${income.title}`} title="Excluir" onClick={() => onDelete(income)} />
      </div>
    </li>
  )
}
