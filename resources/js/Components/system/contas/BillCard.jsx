import { CircleCheck, History, Pause, Pencil, Play, Trash2 } from 'lucide-react'
import { Badge, Button } from '@/Components/ui'
import { formatCurrencyBRL } from '@/Lib/formatters'
import { formatDueDay, getNextDueInfo } from '@/Utils/bills'

const RECURRENCE = { monthly: 'Mensal', yearly: 'Anual', none: 'Única' }

const dueTone = (info) => (info.paid ? 'success' : info.overdue ? 'danger' : info.soon ? 'warning' : 'neutral')

export default function BillCard({ bill, onEdit, onPay, onToggle, onDelete, onHistory, busy }) {
  const active = bill.status === 'active'
  const due = getNextDueInfo(bill)
  const stats = bill.payment_stats ?? {}
  const variable = bill.amount == null
  const details = [RECURRENCE[bill.recurrence_type], bill.due_day && `vence ${formatDueDay(bill.due_day)}`, bill.category?.name].filter(Boolean)

  return (
    <li className="flex flex-col gap-3 py-4 md:flex-row md:items-center">
      <div className="min-w-0 flex-1">
        <h4 className="flex flex-wrap items-center gap-2 text-sm font-semibold text-content-primary">
          <span className="min-w-0 break-words">{bill.title}</span>
          {active && due && <Badge tone={dueTone(due)}>{due.text.replace(' · ', ', ')}</Badge>}
          {!active && <Badge>Inativa</Badge>}
        </h4>
        <p className="mt-0.5 text-xs text-content-muted">{details.join(', ')}</p>
        {bill.description && <p className="mt-0.5 truncate text-xs text-content-muted">{bill.description}</p>}
      </div>

      <div className="flex items-center justify-between gap-3">
        <div className="md:text-right">
          <p className="text-sm font-semibold tabular-nums text-content-primary">{variable ? 'Valor variável' : formatCurrencyBRL(bill.amount)}</p>
          {stats.payments_count > 0 && <p className="text-xs tabular-nums text-content-muted">Média {formatCurrencyBRL(stats.avg_paid)}</p>}
        </div>
        {active && !due?.paid && <Button size="sm" icon={CircleCheck} disabled={busy} onClick={() => onPay(bill)}>Pagar</Button>}
      </div>

      <div className="-ml-2 flex gap-1 md:ml-0">
        <Button variant="ghost" iconOnly icon={History} aria-label={`Histórico de ${bill.title}`} title="Histórico" onClick={() => onHistory(bill)} />
        <Button variant="ghost" iconOnly icon={Pencil} aria-label={`Editar ${bill.title}`} title="Editar" disabled={busy} onClick={() => onEdit(bill)} />
        <Button
          variant="ghost"
          iconOnly
          icon={active ? Pause : Play}
          aria-label={`${active ? 'Desativar' : 'Ativar'} ${bill.title}`}
          title={active ? 'Desativar' : 'Ativar'}
          disabled={busy}
          onClick={() => onToggle(bill)}
        />
        <Button variant="ghost" iconOnly icon={Trash2} aria-label={`Remover ${bill.title}`} title="Remover" disabled={busy} onClick={() => onDelete(bill)} />
      </div>
    </li>
  )
}
