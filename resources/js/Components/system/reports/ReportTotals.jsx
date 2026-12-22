import { CalendarRange, CircleAlert, PiggyBank, TrendingUp } from 'lucide-react'
import { StatCard } from '@/Components/ui'
import { formatCurrencyBRL } from '@/Lib/formatters'

const percent = (value) => `${value.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%`

/** Quatro números que resumem o filtro atual. */
export default function ReportTotals({ totals, loading }) {
  const t = totals ?? {}
  const hasIncome = t.net != null
  const wait = loading && !totals

  return (
    <section aria-label="Resumo do período" className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {hasIncome || wait ? (
        <StatCard
          highlight
          loading={wait}
          icon={PiggyBank}
          label="Sobra do período"
          value={t.net}
          money
          change={t.savings_rate != null ? percent(t.savings_rate) : undefined}
          trend="none"
          tone={t.net < 0 ? 'negative' : 'positive'}
          caption={t.savings_rate != null ? 'da renda. Receitas menos despesas' : 'Receitas menos despesas'}
        />
      ) : (
        <StatCard highlight icon={PiggyBank} label="Total filtrado" value={t.expenses} money caption="A sobra só aparece sem filtro de cartão, categoria ou título" />
      )}
      {hasIncome || wait ? (
        <StatCard loading={wait} icon={TrendingUp} label="Receitas" value={t.income} money caption="Renda mensal e entradas avulsas" />
      ) : (
        <StatCard icon={TrendingUp} label="Média por compra" value={t.average} money caption={`${t.count} ${t.count === 1 ? 'lançamento' : 'lançamentos'}`} />
      )}
      <StatCard
        loading={wait}
        icon={CalendarRange}
        label={hasIncome ? 'Despesas' : 'Média por mês'}
        value={hasIncome ? t.expenses : t.monthly_average}
        money
        caption={hasIncome ? `Média de ${formatCurrencyBRL(t.monthly_average)} por mês` : t.top_month ? `Maior mês: ${t.top_month.label}` : undefined}
      />
      <StatCard
        loading={wait}
        icon={CircleAlert}
        label="A pagar"
        value={t.pending}
        money
        change={t.overdue_count > 0 ? `${formatCurrencyBRL(t.overdue)} em atraso` : undefined}
        trend="none"
        tone="negative"
        caption={t.overdue_count > 0 ? undefined : 'Nada em atraso'}
      />
    </section>
  )
}
