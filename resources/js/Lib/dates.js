/*
 * Datas no fuso de quem usa o app. `toISOString()` converte para UTC: no
 * Brasil (UTC-3), a partir das 21h ela já devolve o dia seguinte.
 */
const pad = (n) => String(n).padStart(2, '0')

/** Date → "2026-12-22" (data local). */
export function toISODate(date = new Date()) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

/** Primeiro dia do mês de `date` até `date`, em "AAAA-MM-DD". */
export function monthToDate(date = new Date()) {
  return {
    startDate: toISODate(new Date(date.getFullYear(), date.getMonth(), 1)),
    endDate: toISODate(date),
  }
}

/** Dias inteiros entre duas datas locais (ignora hora e horário de verão). */
export function daysBetween(from, to) {
  const a = Date.UTC(from.getFullYear(), from.getMonth(), from.getDate())
  const b = Date.UTC(to.getFullYear(), to.getMonth(), to.getDate())
  return Math.round((b - a) / 86400000)
}

/**
 * Próxima data em que cai o dia `day` do mês (hoje conta). Em meses mais
 * curtos vale o último dia: dia 31 em fevereiro vira 28 ou 29.
 */
export function nextDayOfMonth(day, today = new Date()) {
  const wanted = Number(day)
  if (!Number.isInteger(wanted) || wanted < 1 || wanted > 31) return null

  const inMonth = (offset) => {
    const year = today.getFullYear()
    const month = today.getMonth() + offset
    const lastDay = new Date(year, month + 1, 0).getDate()
    return new Date(year, month, Math.min(wanted, lastDay))
  }

  const current = inMonth(0)
  return daysBetween(today, current) >= 0 ? current : inMonth(1)
}

/** Dias até a próxima ocorrência do dia do mês, ou null se o dia não vale. */
export function daysUntilDayOfMonth(day, today = new Date()) {
  const next = nextDayOfMonth(day, today)
  return next ? daysBetween(today, next) : null
}
