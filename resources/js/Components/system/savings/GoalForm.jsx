import { useEffect, useState } from 'react'
import axios from 'axios'
import { toast } from 'react-toastify'
import Modal from '@/Components/common/Modal'
import OptionGrid from '@/Components/common/OptionGrid'
import { Button, Field, Input, MoneyInput } from '@/Components/ui'
import { errorMessage, fieldErrors } from '@/Lib/formErrors'
import { AVAILABLE_COLORS } from '@/Utils/categoryIcons'

const ICONS = [
  ['💰', 'Dinheiro'], ['🐷', 'Cofrinho'], ['🏠', 'Casa'], ['🚗', 'Carro'], ['✈️', 'Viagem'], ['🏖️', 'Férias'], ['🎓', 'Estudos'], ['📱', 'Eletrônicos'],
  ['💊', 'Saúde'], ['🏋️', 'Esporte'], ['🎮', 'Lazer'], ['🎁', 'Presente'], ['💍', 'Casamento'], ['👶', 'Filhos'],
].map(([value, label]) => ({ value, label, icon: value }))
const COLORS = AVAILABLE_COLORS.map(({ name, hex }) => ({ value: hex, label: name, color: hex }))
// Toda meta tem ícone e cor no banco; sem escolha, valem os padrões de lá.
const DEFAULT_ICON = '💰'
const DEFAULT_COLOR = '#f43f5e'

const initialForm = (goal) => ({
  title: goal?.title ?? '',
  description: goal?.description ?? '',
  target: goal ? Number(goal.target_amount) : '',
  icon: goal?.icon ?? null,
  color: goal?.color ?? null,
})

/** Cria uma meta ou, com `goal`, edita uma existente. */
export default function GoalForm({ isOpen, onClose, onSuccess, goal = null }) {
  const [form, setForm] = useState(() => initialForm(goal))
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const set = (key) => (value) => setForm((current) => ({ ...current, [key]: value }))

  useEffect(() => {
    if (!isOpen) return
    setForm(initialForm(goal))
    setErrors({})
  }, [isOpen, goal])

  const submit = async (event) => {
    event.preventDefault()
    if (saving) return

    const missing = {}
    if (form.title.trim().length < 2) missing.title = 'Informe um nome com pelo menos 2 letras.'
    if (!(Number(form.target) > 0)) missing.target_amount = 'Informe um valor maior que zero.'
    if (Object.keys(missing).length) return setErrors(missing)

    const payload = { title: form.title.trim(), description: form.description.trim() || null, target_amount: Number(form.target), icon: form.icon ?? DEFAULT_ICON, color: form.color ?? DEFAULT_COLOR }

    setSaving(true)
    setErrors({})
    try {
      if (goal) await axios.put(route('savings.update', goal.id), payload)
      else await axios.post(route('savings.store'), payload)
      toast.success(goal ? 'Meta atualizada.' : 'Meta criada.')
      onClose?.()
      onSuccess?.()
    } catch (error) {
      const fields = fieldErrors(error)
      setErrors(fields)
      if (Object.keys(fields).length === 0) toast.error(errorMessage(error, 'Não foi possível salvar a meta.'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={saving ? undefined : onClose} maxWidth="lg" title={goal ? 'Editar meta' : 'Nova meta'}>
      <form className="space-y-4" onSubmit={submit} noValidate>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Nome" required error={errors.title}>
            <Input maxLength={255} placeholder="Reserva de emergência" value={form.title} onChange={(event) => set('title')(event.target.value)} />
          </Field>
          <Field label="Quanto quer juntar" required error={errors.target_amount}>
            <MoneyInput value={form.target} onValueChange={set('target')} />
          </Field>
        </div>
        <Field label="Descrição" optional error={errors.description}>
          <Input maxLength={1000} value={form.description} onChange={(event) => set('description')(event.target.value)} />
        </Field>
        <OptionGrid label="Ícone" options={ICONS} value={form.icon} onChange={set('icon')} />
        <OptionGrid label="Cor" options={COLORS} value={form.color} onChange={set('color')} />
        <div className="flex justify-end gap-2 pt-1">
          <Button variant="secondary" onClick={onClose} disabled={saving}>Cancelar</Button>
          <Button type="submit" loading={saving}>{goal ? 'Salvar' : 'Criar meta'}</Button>
        </div>
      </form>
    </Modal>
  )
}
