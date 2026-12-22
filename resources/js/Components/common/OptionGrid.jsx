import { Check } from 'lucide-react'

/**
 * Escolha opcional numa grade: clicar na opção marcada desmarca.
 * options: [{ value, label, icon }] ou [{ value, label, color }]
 */
export default function OptionGrid({ label, options, value, onChange }) {
  return (
    <fieldset>
      <legend className="mb-1.5 text-[13px] font-medium text-content-secondary">
        {label} <span className="font-normal text-content-muted">(opcional)</span>
      </legend>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => {
          const selected = option.value === value
          return (
            <button
              key={option.value}
              type="button"
              aria-label={option.label}
              aria-pressed={selected}
              title={option.label}
              onClick={() => onChange(selected ? null : option.value)}
              style={option.color ? { backgroundColor: option.color } : undefined}
              className={`flex h-10 w-10 items-center justify-center rounded-chip border text-lg transition-colors ${
                selected ? 'border-theme-accent ring-2 ring-theme-accent ring-offset-2 ring-offset-surface-raised' : 'border-line hover:border-line-strong'
              } ${option.color ? '' : 'bg-surface-sunken'}`}
            >
              {option.color ? selected && <Check aria-hidden="true" className="h-4 w-4 text-white drop-shadow" /> : <span aria-hidden="true">{option.icon}</span>}
            </button>
          )
        })}
      </div>
    </fieldset>
  )
}
