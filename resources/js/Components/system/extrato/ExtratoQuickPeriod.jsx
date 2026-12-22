import { monthToDate, toISODate } from '@/Lib/dates'

const lastDays = (count) => {
  const now = new Date()
  return { startDate: toISODate(new Date(now.getFullYear(), now.getMonth(), now.getDate() - count + 1)), endDate: toISODate(now) }
}

const lastMonth = () => {
  const now = new Date()
  return { startDate: toISODate(new Date(now.getFullYear(), now.getMonth() - 1, 1)), endDate: toISODate(new Date(now.getFullYear(), now.getMonth(), 0)) }
}

const PRESETS = [
  { label: 'Hoje', get: () => lastDays(1) },
  { label: '7 dias', get: () => lastDays(7) },
  { label: '30 dias', get: () => lastDays(30) },
  { label: 'Este mês', get: () => monthToDate() },
  { label: 'Mês passado', get: lastMonth },
]

/** Atalhos de período. Com datas escolhidas à mão, nenhum fica marcado. */
export default function ExtratoQuickPeriod({ startDate, endDate, onSelect }) {
  const active = PRESETS.findIndex(({ get }) => {
    const dates = get()
    return dates.startDate === startDate && dates.endDate === endDate
  })

  return (
    <div role="group" aria-label="Período" className="flex flex-wrap gap-2">
      {PRESETS.map(({ label, get }, index) => (
        <button
          key={label}
          type="button"
          aria-pressed={index === active}
          onClick={() => onSelect(get())}
          className={`h-10 rounded-chip border px-3.5 text-sm font-medium transition-colors ${
            index === active
              ? 'border-transparent bg-theme-accent text-theme-on-accent'
              : 'border-line bg-surface-sunken text-content-secondary hover:border-line-strong hover:text-content-primary'
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  )
}
