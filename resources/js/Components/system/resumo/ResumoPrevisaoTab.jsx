import { useState } from 'react'
import { Badge, Card, Switch } from '@/Components/ui'
import { formatCurrencyBRL } from '@/Lib/formatters'
import { getIconEmoji } from '@/Utils/categoryIcons'

const Total = ({ value }) => <span className="text-sm font-semibold tabular-nums text-content-primary">{formatCurrencyBRL(value)}</span>

function Line({ label, icon, badge, value }) {
  return (
    <li className="flex items-center justify-between gap-3 py-2.5">
      <span className="flex min-w-0 items-center gap-2 text-sm text-content-secondary">
        {icon && <span aria-hidden="true">{getIconEmoji(icon)}</span>}
        <span className="truncate">{label}</span>
        {badge && <Badge tone="warning">{badge}</Badge>}
      </span>
      <Total value={value} />
    </li>
  )
}

export default function ResumoPrevisaoTab({ data }) {
  const [usePending, setUsePending] = useState(false)
  const [includeDebit, setIncludeDebit] = useState(false)
  const { invoice, bills, debit_category_averages: debit } = data

  const invoiceTotal = usePending ? invoice.pending.total : invoice.projected.total
  const total = invoiceTotal + bills.total + (includeDebit ? debit.total : 0)
  const parts = [usePending ? 'fatura pendente' : 'fatura do mês', 'contas a pagar', includeDebit && 'média do débito'].filter(Boolean)
  const otherMonth = usePending && invoice.pending.month_key && invoice.pending.month_key !== data.month_key

  return (
    <div className="space-y-4">
      <section className="surface-card stat-hero grid gap-5 p-5 lg:grid-cols-2 lg:items-center">
        <div aria-live="polite">
          <h2 className="text-sm font-semibold text-theme-accent">Quanto deve sair em {data.month_label}</h2>
          <p className="mt-1 text-3xl font-semibold tracking-tight tabular-nums text-content-primary">{formatCurrencyBRL(total)}</p>
          <p className="mt-1 text-sm text-content-muted">Soma de {parts.join(' + ')}.</p>
        </div>
        <div className="space-y-4">
          <Switch
            checked={usePending}
            onChange={setUsePending}
            label="Usar a fatura pendente"
            description={usePending && !invoice.pending.has_pending ? 'Não há fatura pendente agora.' : otherMonth ? `A fatura pendente é de ${invoice.pending.month_label}.` : 'No lugar da fatura prevista para o mês.'}
          />
          <Switch checked={includeDebit} onChange={setIncludeDebit} label="Somar a média do débito" description="Quanto você costuma gastar à vista, pela média de 4 meses." />
        </div>
      </section>

      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-3">
        <Card title="Fatura do mês" actions={<Total value={invoice.projected.total} />}>
          {invoice.projected.cards.length > 0 ? (
            <ul className="divide-y divide-line">{invoice.projected.cards.map((card) => <Line key={card.bank_user_id} label={card.card_name} value={card.total} />)}</ul>
          ) : (
            <p className="py-4 text-center text-sm text-content-muted">Nenhum cartão com fatura neste mês.</p>
          )}
        </Card>
        <Card title="Contas a pagar" actions={<Total value={bills.total} />}>
          {bills.items.length > 0 ? (
            <ul className="divide-y divide-line">
              {bills.items.map((bill) => <Line key={bill.id} label={bill.title} icon={bill.category_icon} badge={bill.is_estimated && 'Estimada'} value={bill.amount} />)}
            </ul>
          ) : (
            <p className="py-4 text-center text-sm text-content-muted">Nenhuma conta neste mês.</p>
          )}
        </Card>
        <Card title="Média no débito" actions={<Total value={debit.total} />}>
          {debit.categories.length > 0 ? (
            <ul className="divide-y divide-line">
              {debit.categories.map((item, index) => <Line key={item.category_id ?? index} label={item.category_name} icon={item.category_icon} value={item.average} />)}
            </ul>
          ) : (
            <p className="py-4 text-center text-sm text-content-muted">Ainda não há meses suficientes para calcular a média.</p>
          )}
        </Card>
      </div>
    </div>
  )
}
