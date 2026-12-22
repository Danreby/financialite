import { Badge, Card } from '@/Components/ui'
import { incomeType } from '@/Constants/incomeTypes'
import { formatCurrencyBRL } from '@/Lib/formatters'

export default function ResumoIncomeSection({ incomes = [] }) {
  const total = incomes.reduce((sum, income) => sum + Number(income.amount || 0), 0)

  return (
    <Card title="Receitas do mês" actions={<span className="text-sm font-semibold tabular-nums text-content-primary">{formatCurrencyBRL(total)}</span>} className="h-full">
      {incomes.length === 0 ? (
        <p className="py-6 text-center text-sm text-content-muted">Nenhuma receita neste mês.</p>
      ) : (
        <ul className="divide-y divide-line">
          {incomes.map((income, index) => {
            const Icon = incomeType(income.type).icon
            const details = [income.type_label, income.payment_day_label, income.bank_name || income.bank_account_name].filter(Boolean)
            return (
              <li key={income.id ?? index} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                <span className="icon-chip"><Icon aria-hidden="true" /></span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-content-primary">{income.title}</p>
                  <p className="truncate text-xs text-content-muted">{details.join(' · ')}</p>
                </div>
                {!income.is_recurring && <Badge tone="info">Avulsa</Badge>}
                <span className="shrink-0 text-sm font-semibold tabular-nums text-success-strong">{formatCurrencyBRL(income.amount)}</span>
              </li>
            )
          })}
        </ul>
      )}
    </Card>
  )
}
