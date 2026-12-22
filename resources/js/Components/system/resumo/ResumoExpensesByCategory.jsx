import { Card } from '@/Components/ui'
import ReportsGroupBreakdown from '@/Components/system/reports/ReportsGroupBreakdown'

export default function ResumoExpensesByCategory({ expenses = [] }) {
  if (expenses.length === 0) {
    return (
      <Card title="Despesas por categoria" className="h-full">
        <p className="py-6 text-center text-sm text-content-muted">Nenhuma despesa neste mês.</p>
      </Card>
    )
  }
  return (
    <ReportsGroupBreakdown
      title="Despesas por categoria"
      total={expenses.reduce((sum, expense) => sum + Number(expense.total || 0), 0)}
      items={expenses.map((expense) => ({ name: expense.category_name, icon: expense.category_icon, color: expense.category_color, total: expense.total, count: expense.count }))}
    />
  )
}
