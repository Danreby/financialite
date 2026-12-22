/* Contas do Extrato sobre os grupos por dia que o servidor devolve. */
import { daysBetween } from './dates.js'

/** O que o lançamento pesa no período: a parcela no crédito, o total no débito. */
export const transactionValue = (tx) => Number(tx.type === 'credit' ? tx.installment_amount ?? tx.amount : tx.amount) || 0

/** Gastos por categoria, do maior para o menor. */
export function groupByCategory(days) {
  const groups = new Map()
  for (const tx of days.flatMap((day) => day.transactions ?? [])) {
    const name = tx.category_name || 'Sem categoria'
    const group = groups.get(name) ?? { name, icon: tx.category_icon, color: tx.category_color, total: 0, count: 0 }
    group.total += transactionValue(tx)
    group.count += 1
    groups.set(name, group)
  }
  return [...groups.values()].sort((a, b) => b.total - a.total)
}

/** Quantos dias o período cobre, contando o primeiro e o último ("AAAA-MM-DD"). */
export function periodDays(startDate, endDate) {
  const from = new Date(`${startDate}T00:00:00`)
  const to = new Date(`${endDate}T00:00:00`)
  return Number.isNaN(from.getTime()) || Number.isNaN(to.getTime()) ? 1 : Math.max(1, daysBetween(from, to) + 1)
}
