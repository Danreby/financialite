/* Regras de Parcelamentos. A linha e os totais usam as mesmas funções. */
const num = (value) => Number(value) || 0

export function remainingInstallments(tx) {
  if (tx.status === 'paid') return 0
  return Math.max(0, num(tx.remaining_installments ?? num(tx.total_installments) - num(tx.current_installment)))
}

export const remainingAmount = (tx) => num(tx.installment_amount) * remainingInstallments(tx)

/** Percentual já percorrido, de 0 a 100. */
export function installmentProgress(tx) {
  const total = num(tx.total_installments)
  return total > 0 ? Math.min(100, Math.round((num(tx.current_installment) / total) * 100)) : 0
}

export function installmentStats(list) {
  return list.reduce(
    (acc, tx) => {
      if (tx.status === 'paid') acc.paid += 1
      else acc.active += 1
      if (tx.status === 'overdue') acc.overdue += 1
      acc.remainingAmount += remainingAmount(tx)
      acc.paidAmount += num(tx.installment_amount) * num(tx.current_installment)
      return acc
    },
    { active: 0, paid: 0, overdue: 0, remainingAmount: 0, paidAmount: 0 },
  )
}

const SORTS = {
  remaining_desc: (a, b) => remainingInstallments(b) - remainingInstallments(a),
  amount_desc: (a, b) => num(b.amount) - num(a.amount),
  completion_asc: (a, b) => (a.completion_month ?? '').localeCompare(b.completion_month ?? ''),
  title_asc: (a, b) => (a.title ?? '').localeCompare(b.title ?? '', 'pt-BR'),
}

export function filterInstallments(list, { status = 'all', card = '', category = '', search = '', sort = 'remaining_desc' } = {}) {
  const query = search.trim().toLowerCase()
  return list
    .filter((tx) => status === 'all' || (status === 'active' ? tx.status !== 'paid' : tx.status === status))
    .filter((tx) => !card || String(tx.bank_user_id) === String(card))
    .filter((tx) => !category || String(tx.category_id) === String(category))
    .filter((tx) => !query || [tx.title, tx.description].some((text) => text?.toLowerCase().includes(query)))
    .sort(SORTS[sort] ?? SORTS.remaining_desc)
}
