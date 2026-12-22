import { CalendarCheck, Flame, Gauge } from 'lucide-react'
import { StatCard } from '@/Components/ui'

/** O que o calendário mostra em números: dias com gasto, dia mais caro e média. */
export default function CalendarSummaryPanel({ days = [] }) {
  const active = days.filter((day) => day.count > 0)
  const total = active.reduce((sum, day) => sum + Number(day.total || 0), 0)
  const transactions = active.reduce((sum, day) => sum + day.count, 0)
  const top = active.reduce((best, day) => (!best || day.total > best.total ? day : best), null)

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:grid-cols-1">
      <StatCard label="Dias com gasto" icon={CalendarCheck} value={`${active.length} de ${days.length}`} caption={`${transactions} ${transactions === 1 ? 'transação' : 'transações'} no mês`} />
      <StatCard label="Dia mais caro" icon={Flame} money={Boolean(top)} value={top ? top.total : 'Nenhum'} caption={top ? new Date(`${top.date}T00:00:00`).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' }) : undefined} />
      <StatCard label="Média por dia com gasto" icon={Gauge} money value={active.length ? total / active.length : 0} />
    </div>
  )
}
