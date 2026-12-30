/* Regras de Contas a pagar. */
import { nextDayOfMonth, toISODate } from './dates.js'
import { getNextDueInfo } from '../Utils/bills.js'

const num = (value) => Number.parseFloat(value) || 0

export function billStats(bills) {
  const active = bills.filter((bill) => bill.status === 'active')
  const sum = (type) => active.filter((bill) => bill.recurrence_type === type).reduce((total, bill) => total + num(bill.amount), 0)
  const monthly = sum('monthly')

  const byCategory = new Map()
  for (const bill of active.filter((item) => item.recurrence_type === 'monthly')) {
    const name = bill.category?.name || 'Sem categoria'
    const group = byCategory.get(name) ?? { name, icon: bill.category?.icon, color: bill.category?.color, total: 0, count: 0 }
    group.total += num(bill.amount)
    group.count += 1
    byCategory.set(name, group)
  }

  const due = active.map((bill) => getNextDueInfo(bill)).filter((info) => info && !info.paid)

  return {
    active: active.length,
    inactive: bills.length - active.length,
    monthly,
    yearly: monthly * 12 + sum('yearly'),
    paidThisYear: bills.reduce((total, bill) => total + num(bill.payment_stats?.total_paid_this_year), 0),
    overdue: due.filter((info) => info.overdue).length,
    upcoming: due.filter((info) => !info.overdue && info.daysUntil <= 7).length,
    categories: [...byCategory.values()].sort((a, b) => b.total - a.total),
  }
}

export function filterBills(bills, { filter = 'all', search = '' } = {}) {
  const term = search.trim().toLowerCase()
  return bills
    .filter((bill) => filter === 'all' || (filter === 'overdue' ? Boolean(getNextDueInfo(bill)?.overdue) : bill.status === filter))
    .filter((bill) => !term || [bill.title, bill.description, bill.category?.name].some((text) => text?.toLowerCase().includes(term)))
}

const GROUPS = [
  { key: 'overdue', label: 'Vencidas' },
  { key: 'week', label: 'Vencem em 7 dias' },
  { key: 'later', label: 'Próximas' },
  { key: 'paid', label: 'Pagas' },
  { key: 'inactive', label: 'Inativas' },
]

function groupOf(bill) {
  if (bill.status !== 'active') return 'inactive'
  const info = getNextDueInfo(bill)
  if (!info) return 'later'
  if (info.paid) return 'paid'
  if (info.overdue) return 'overdue'
  return info.daysUntil <= 7 ? 'week' : 'later'
}

/** Contas separadas por urgência, só com os grupos que têm algo. */
export function groupBills(bills) {
  return GROUPS.map((group) => ({
    ...group,
    bills: bills
      .filter((bill) => groupOf(bill) === group.key)
      .sort((a, b) => (getNextDueInfo(a)?.daysUntil ?? Infinity) - (getNextDueInfo(b)?.daysUntil ?? Infinity) || a.title.localeCompare(b.title, 'pt-BR')),
  })).filter((group) => group.bills.length > 0)
}

/**
 * Data de início a enviar ao salvar. Na conta única ela é o próprio vencimento, e
 * na anual define o mês; por isso vale a próxima ocorrência do dia escolhido. Na
 * edição devolve undefined quando a data gravada continua valendo.
 */
export function billStartDate(bill, { recurrence_type: recurrence, due_day: dueDay }, today = new Date()) {
  const recurrenceChanged = bill?.recurrence_type !== recurrence
  const dayChanged = Number(bill?.due_day) !== Number(dueDay)
  if (bill && !recurrenceChanged && !(recurrence === 'none' && dayChanged)) return undefined
  if (recurrence !== 'monthly') return toISODate(nextDayOfMonth(dueDay, today))
  return bill ? undefined : toISODate(today)
}

/** Vencimento sugerido ao pagar. Dia 31 em mês curto vira o último dia do mês. */
export function defaultDueDate(bill, today = new Date()) {
  if (bill.next_due_date) return bill.next_due_date
  if (bill.recurrence_type === 'monthly' && bill.due_day) {
    const lastDay = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate()
    return toISODate(new Date(today.getFullYear(), today.getMonth(), Math.min(bill.due_day, lastDay)))
  }
  return bill.start_date || toISODate(today)
}
