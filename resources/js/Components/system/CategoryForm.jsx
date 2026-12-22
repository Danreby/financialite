import { useEffect, useState } from 'react'
import axios from 'axios'
import { Check } from 'lucide-react'
import { toast } from 'react-toastify'
import Modal from '@/Components/common/Modal'
import { Button, Field, Input, SegmentedControl } from '@/Components/ui'
import { errorMessage, fieldErrors } from '@/Lib/formErrors'
import { AVAILABLE_COLORS, AVAILABLE_ICONS } from '@/Utils/categoryIcons'

const TYPES = [
  { value: 'expense', label: 'Despesa' },
  { value: 'income', label: 'Receita' },
]

const initialForm = (category) => ({
  name: category?.name ?? '',
  type: category?.type ?? 'expense',
  icon: category?.icon ?? null,
  color: category?.color ?? null,
})

/** Escolha opcional numa grade: clicar na opção marcada desmarca. */
function OptionGrid({ label, options, value, onChange }) {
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

const ICONS = AVAILABLE_ICONS.map(({ name, label, icon }) => ({ value: name, label, icon }))
const COLORS = AVAILABLE_COLORS.map(({ name, hex }) => ({ value: hex, label: name, color: hex }))

/** Cria uma categoria ou, com `category`, edita uma existente. */
export default function CategoryForm({ isOpen, onClose, onSuccess, categories = [], category = null }) {
  const editing = Boolean(category)
  const [form, setForm] = useState(() => initialForm(category))
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const set = (key) => (value) => setForm((current) => ({ ...current, [key]: value }))

  useEffect(() => {
    if (!isOpen) return
    setForm(initialForm(category))
    setErrors({})
  }, [isOpen, category])

  const submit = async (event) => {
    event.preventDefault()
    if (saving) return

    const name = form.name.trim()
    if (!name) return setErrors({ name: 'Informe o nome da categoria.' })
    const repeated = categories.some((item) => item.id !== category?.id && item.name?.trim().toLowerCase() === name.toLowerCase())
    if (repeated) return setErrors({ name: 'Você já tem uma categoria com esse nome.' })

    // Ícone e cor vazios não vão no pedido: para o servidor, ausente é "sem ícone".
    const payload = { name, type: form.type, ...(form.icon && { icon: form.icon }), ...(form.color && { color: form.color }) }

    setSaving(true)
    setErrors({})
    try {
      const { data } = editing ? await axios.put(route('categories.update', category.id), payload) : await axios.post(route('categories.store'), payload)
      toast.success(editing ? 'Categoria atualizada.' : 'Categoria criada.')
      onClose?.()
      onSuccess?.(data ?? {})
    } catch (error) {
      const fields = fieldErrors(error)
      setErrors(fields)
      if (!fields.name) toast.error(Object.values(fields)[0] ?? errorMessage(error, 'Não foi possível salvar a categoria.'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={saving ? undefined : onClose} maxWidth="lg" title={editing ? 'Editar categoria' : 'Nova categoria'}>
      <form className="space-y-5" onSubmit={submit} noValidate>
        <Field label="Nome" required error={errors.name}>
          <Input maxLength={120} placeholder="Mercado" value={form.name} onChange={(event) => set('name')(event.target.value)} />
        </Field>
        <SegmentedControl fullWidth label="Tipo" options={TYPES} value={form.type} onChange={set('type')} />
        <OptionGrid label="Ícone" options={ICONS} value={form.icon} onChange={set('icon')} />
        <OptionGrid label="Cor" options={COLORS} value={form.color} onChange={set('color')} />
        <div className="flex justify-end gap-2 pt-1">
          <Button variant="secondary" onClick={onClose} disabled={saving}>Cancelar</Button>
          <Button type="submit" loading={saving}>{editing ? 'Salvar' : 'Criar categoria'}</Button>
        </div>
      </form>
    </Modal>
  )
}
