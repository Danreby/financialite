import { ArrowDownCircle, ArrowUpCircle, Wallet } from 'lucide-react'
import { StatCard } from '@/Components/ui'

export default function ResumoSummaryCards({ summary, loading = false }) {
  const { total_income = 0, total_expenses = 0, balance = 0 } = summary ?? {}
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      <StatCard highlight label="Sobra do mês" icon={Wallet} money value={balance} loading={loading} caption={balance < 0 ? 'As despesas passaram das receitas' : 'Receitas menos despesas'} />
      <StatCard label="Receitas" icon={ArrowUpCircle} money value={total_income} loading={loading} />
      <StatCard label="Despesas" icon={ArrowDownCircle} money value={total_expenses} loading={loading} />
    </div>
  )
}
