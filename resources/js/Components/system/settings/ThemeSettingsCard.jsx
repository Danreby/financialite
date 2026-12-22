import { Check } from 'lucide-react'
import { toast } from 'react-toastify'
import { Card, SegmentedControl } from '@/Components/ui'
import { THEMES, useTheme } from '@/Contexts/ThemeContext'

const MODES = [
  { value: 'light', label: 'Claro' },
  { value: 'dark', label: 'Escuro' },
  { value: 'system', label: 'Automático' },
]

export default function ThemeSettingsCard() {
  const { theme, setTheme, colorMode, setColorMode, resolvedMode } = useTheme()

  // A cor muda na hora; se o servidor recusar, o contexto volta para a anterior.
  const choose = (key) => setTheme(key).catch(() => toast.error('Não foi possível salvar a cor.'))

  return (
    <Card title="Aparência">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-medium text-content-primary">Modo</p>
          <p className="text-xs text-content-muted">O automático acompanha o seu sistema.</p>
        </div>
        <SegmentedControl label="Modo de cor" options={MODES} value={colorMode} onChange={setColorMode} />
      </div>

      {/* Rádios nativos: as setas trocam a cor e o leitor anuncia "3 de 7". */}
      <fieldset className="mt-6">
        <legend className="text-sm font-medium text-content-primary">Cor de destaque</legend>
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
          {Object.values(THEMES).map((palette) => (
            <label key={palette.key} className="cursor-pointer">
              <input type="radio" name="palette" value={palette.key} checked={theme === palette.key} onChange={() => choose(palette.key)} className="peer sr-only" />
              <span className="flex items-center gap-3 rounded-chip border border-line bg-surface-sunken p-3 transition-colors hover:border-line-strong peer-checked:border-theme-accent peer-checked:bg-theme-accent-soft peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-theme-accent">
                <span aria-hidden="true" style={{ backgroundColor: palette[resolvedMode].accent }} className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full ring-1 ring-inset ring-white/15">
                  {theme === palette.key && <Check className="h-4 w-4 text-theme-on-accent" />}
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-medium text-content-primary">{palette.label}</span>
                  <span className="block truncate text-xs text-content-muted">{palette.description}</span>
                </span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>
    </Card>
  )
}
