/* Meses no formato "AAAA-MM", o mesmo que o back end usa em month_key. */

/** "2026-12" do dia de hoje (data local). */
export function currentMonthKey(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
}

/** "2026-12" → número de meses desde o ano zero, para comparar e somar. */
export function monthKeyToIndex(key) {
  const [year, month] = String(key ?? '').split('-').map((part) => parseInt(part, 10))
  return Number.isNaN(year) || !month ? 0 : year * 12 + (month - 1)
}

/** Soma `offset` meses: shiftMonth("2026-01", -1) → "2025-12". */
export function shiftMonth(key, offset) {
  const index = monthKeyToIndex(key) + offset
  return `${Math.floor(index / 12)}-${String((index % 12) + 1).padStart(2, '0')}`
}

/** "2026-12" → "Dezembro de 2026". */
export function monthLabel(key) {
  if (!key) return ''
  const index = monthKeyToIndex(key)
  if (!index) return String(key)
  const text = new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' }).format(new Date(Math.floor(index / 12), index % 12, 1))
  return text.charAt(0).toUpperCase() + text.slice(1)
}

/** Um grupo por mês, do mais antigo para o mais novo; descarta grupos sem mês. */
export function sortMonthlyGroups(groups) {
  const byKey = new Map()
  for (const group of Array.isArray(groups) ? groups : []) {
    if (typeof group?.month_key === 'string' && group.month_key && !byKey.has(group.month_key)) {
      byKey.set(group.month_key, group)
    }
  }
  return [...byKey.values()].sort((a, b) => monthKeyToIndex(a.month_key) - monthKeyToIndex(b.month_key))
}

/** Mês existente mais perto de `monthKey` (ele mesmo, se existir). */
export function closestMonthKey(groups, monthKey) {
  if (!groups?.length) return null
  if (!monthKey) return groups[0].month_key
  const target = monthKeyToIndex(monthKey)
  return groups.reduce((best, group) =>
    Math.abs(monthKeyToIndex(group.month_key) - target) < Math.abs(monthKeyToIndex(best.month_key) - target) ? group : best,
  ).month_key
}
