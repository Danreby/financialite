import { Hourglass, Scale, TrendingDown, TrendingUp } from 'lucide-react'
import { StatCard } from '@/Components/ui'
import { formatCurrencyBRL } from '@/Lib/formatters'
import { periodDays } from '@/Lib/statement'

export default function ExtratoSummary({ summary, incomes = [], startDate, endDate, loading }) {
  const wait = loading && !summary
  const s = summary ?? {}

  return (
    <section aria-label="Resumo do período" className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard highlight loading={wait} icon={Scale} label="Saldo" value={s.balance} money caption="Renda mensal menos o que já foi pago" />
      <StatCard loading={wait} icon={TrendingUp} label="Renda mensal" value={s.total_income} money caption={incomes.map((income) => income.title).join(', ') || 'Nenhuma renda cadastrada'} />
      <StatCard loading={wait} icon={TrendingDown} label="Gastos" value={s.total_expenses} money caption={`Média de ${formatCurrencyBRL((s.total_expenses ?? 0) / periodDays(startDate, endDate))} por dia`} />
      <StatCard loading={wait} icon={Hourglass} label="A pagar" value={s.total_unpaid} money caption={`${formatCurrencyBRL(s.total_paid ?? 0)} já pagos`} />
    </section>
  )
}
