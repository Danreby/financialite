import { CreditCard, Pencil, Trash2 } from 'lucide-react'
import { Badge, Button, ProgressBar } from '@/Components/ui'
import { CARD_BRANDS } from '@/Constants/cardBrands'
import { daysUntilDayOfMonth, nextDayOfMonth } from '@/Lib/dates'
import { formatCurrencyBRL } from '@/Lib/formatters'

const shortDate = (date) => date.toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' })

function DueBadge({ day }) {
  const days = daysUntilDayOfMonth(day)
  if (days === null) return <Badge tone="warning">Sem vencimento</Badge>
  if (days > 7) return null
  return <Badge tone={days <= 3 ? 'warning' : 'neutral'}>{days === 0 ? 'Vence hoje' : days === 1 ? 'Vence amanhã' : `Vence em ${days} dias`}</Badge>
}

function DateItem({ label, day }) {
  const next = nextDayOfMonth(day)
  return (
    <div>
      <dt className="text-xs text-content-muted">{label}</dt>
      <dd className="text-sm font-medium text-content-primary">{next ? shortDate(next) : 'Não definido'}</dd>
    </div>
  )
}

export default function CreditCardItem({ card, onEdit, onDelete }) {
  const limit = Number(card.credit_limit) || 0
  const used = Number(card.used_limit) || 0

  return (
    <li className="surface-card flex flex-col gap-4 p-5">
      <div className="flex items-start gap-3">
        <span className="icon-chip icon-chip-accent"><CreditCard aria-hidden="true" /></span>
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-sm font-semibold text-content-primary">{card.name}</h2>
          <p className="text-xs text-content-muted">{card.brand ? CARD_BRANDS[card.brand] ?? card.brand : 'Sem bandeira'}</p>
        </div>
        <DueBadge day={card.due_day} />
      </div>

      <dl className="grid grid-cols-2 gap-3">
        <DateItem label="Próximo fechamento" day={card.closing_day} />
        <DateItem label="Próximo vencimento" day={card.due_day} />
      </dl>

      {limit > 0 ? (
        <ProgressBar value={used} max={limit} label={`${formatCurrencyBRL(used)} de ${formatCurrencyBRL(limit)}`} aria-label={`Limite usado de ${card.name}`} />
      ) : (
        <p className="text-xs text-content-muted">{formatCurrencyBRL(used)} em aberto. Informe o limite para ver quanto resta.</p>
      )}

      {card.description && <p className="text-xs text-content-muted">{card.description}</p>}

      <div className="mt-auto flex gap-2">
        <Button variant="secondary" size="sm" icon={Pencil} aria-label={`Editar ${card.name}`} onClick={() => onEdit(card)}>Editar</Button>
        <Button variant="ghost" size="sm" icon={Trash2} aria-label={`Remover ${card.name}`} onClick={() => onDelete(card)}>Remover</Button>
      </div>
    </li>
  )
}
