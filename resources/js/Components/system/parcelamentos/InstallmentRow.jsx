import { useId, useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { Badge, Button, ProgressBar } from '@/Components/ui'
import { formatCurrencyBRL } from '@/Lib/formatters'
import { installmentProgress, remainingAmount, remainingInstallments } from '@/Lib/installments'
import { monthLabel } from '@/Lib/months'

const STATUS = {
  paid: { label: 'Quitado', tone: 'success', bar: 'success' },
  overdue: { label: 'Vencido', tone: 'danger', bar: 'danger' },
  unpaid: { label: 'Em aberto', tone: 'neutral', bar: 'accent' },
}

const formatDate = (value) => new Date(value).toLocaleDateString('pt-BR')

function Detail({ label, children }) {
  return (
    <div>
      <dt className="text-xs text-content-muted">{label}</dt>
      <dd className="text-sm font-medium text-content-primary">{children}</dd>
    </div>
  )
}

export default function InstallmentRow({ tx }) {
  const [open, setOpen] = useState(false)
  const detailsId = useId()
  const status = STATUS[tx.status] ?? STATUS.unpaid
  const done = tx.status === 'paid'
  const remaining = remainingInstallments(tx)

  return (
    <li className="py-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="flex flex-wrap items-center gap-2 text-sm font-semibold text-content-primary">
            <span className="min-w-0 break-words">{tx.title}</span>
            <Badge tone={status.tone}>{status.label}</Badge>
          </h2>
          <p className="mt-0.5 text-xs text-content-muted">{[tx.bank_name, tx.category_name].filter(Boolean).join(', ') || 'Sem cartão'}</p>
        </div>
        <div className="flex shrink-0 items-start gap-1">
          <div className="text-right">
            <p className="text-sm font-semibold tabular-nums text-content-primary">
              {tx.total_installments}x {formatCurrencyBRL(tx.installment_amount)}
            </p>
            <p className="text-xs tabular-nums text-content-muted">{done ? `Total ${formatCurrencyBRL(tx.amount)}` : `Falta ${formatCurrencyBRL(remainingAmount(tx))}`}</p>
          </div>
          <Button
            variant="ghost"
            iconOnly
            icon={<ChevronDown className={`transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />}
            aria-label={`Detalhes de ${tx.title}`}
            aria-expanded={open}
            aria-controls={detailsId}
            onClick={() => setOpen((value) => !value)}
          />
        </div>
      </div>

      <ProgressBar
        className="mt-3"
        value={installmentProgress(tx)}
        tone={status.bar}
        label={`${tx.current_installment} de ${tx.total_installments} pagas`}
        valueText={done ? 'Concluído' : `Termina em ${monthLabel(tx.completion_month).toLowerCase()}`}
      />

      <dl id={detailsId} hidden={!open} className="mt-4 grid grid-cols-2 gap-3 rounded-chip bg-surface-sunken p-3 sm:grid-cols-4">
        <Detail label="Compra">{formatDate(tx.created_at)}</Detail>
        <Detail label="Primeira parcela">{monthLabel(tx.first_billing_month)}</Detail>
        <Detail label="Valor total">{formatCurrencyBRL(tx.amount)}</Detail>
        <Detail label="Parcelas restantes">{remaining}</Detail>
        {tx.description && <div className="col-span-full"><Detail label="Descrição">{tx.description}</Detail></div>}
      </dl>
    </li>
  )
}
