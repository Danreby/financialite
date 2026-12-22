import { useRef, useState } from 'react'
import { Plus } from 'lucide-react'
import { Button, Field, Input, MoneyInput, SegmentedControl, Select } from '@/Components/ui'
import { formatCurrencyBRL } from '@/Lib/formatters'
import { currentMonthKey } from '@/Lib/months'

const MODES = [
  { value: 'installments', label: 'Parcelada' },
  { value: 'recurring', label: 'Todo mês' },
]

const initialForm = () => ({ title: '', amount: '', installments: '1', mode: 'installments', startMonth: currentMonthKey(), card: '', category: '' })

/** "E se eu comprar isso?": monta uma simulação e devolve em `onAdd`. Nada vai para o servidor. */
export default function SimulationForm({ cards = [], categories = [], onAdd }) {
  const [form, setForm] = useState(initialForm)
  const [errors, setErrors] = useState({})
  const titleRef = useRef(null)
  const set = (key) => (value) => setForm((current) => ({ ...current, [key]: value }))
  const bind = (key) => ({ value: form[key], onChange: (event) => set(key)(event.target.value) })

  const recurring = form.mode === 'recurring'
  const amount = Number(form.amount) || 0
  const installments = Math.max(1, Math.min(360, parseInt(form.installments, 10) || 1))

  const submit = (event) => {
    event.preventDefault()
    const missing = {}
    if (!form.title.trim()) missing.title = 'Diga o que você quer simular.'
    if (amount <= 0) missing.amount = 'Informe um valor maior que zero.'
    if (!form.startMonth) missing.startMonth = 'Escolha o mês.'
    setErrors(missing)
    if (Object.keys(missing).length) return

    onAdd({
      id: globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random()}`,
      title: form.title.trim(),
      amount,
      installments: recurring ? 1 : installments,
      recurring,
      startMonth: form.startMonth,
      card: form.card || null,
      category: form.category || null,
    })
    setForm((current) => ({ ...initialForm(), mode: current.mode }))
    titleRef.current?.focus()
  }

  return (
    <form className="space-y-4" onSubmit={submit} noValidate>
      <SegmentedControl fullWidth label="Tipo de compra" options={MODES} value={form.mode} onChange={set('mode')} />
      <Field label="O que você quer comprar" required error={errors.title}>
        <Input ref={titleRef} maxLength={100} placeholder={recurring ? 'Academia' : 'Notebook'} {...bind('title')} />
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label={recurring ? 'Valor por mês' : 'Valor total'} required error={errors.amount} className={recurring ? 'col-span-2' : ''}>
          <MoneyInput value={form.amount} onValueChange={set('amount')} />
        </Field>
        {!recurring && (
          <Field label="Parcelas" helper={installments > 1 && amount > 0 ? `${installments}x de ${formatCurrencyBRL(amount / installments)}` : undefined}>
            <Input type="number" inputMode="numeric" min={1} max={360} {...bind('installments')} />
          </Field>
        )}
      </div>
      <Field label="A partir de" required error={errors.startMonth}>
        <Input type="month" {...bind('startMonth')} />
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Cartão" optional>
          <Select {...bind('card')}>
            <option value="">Nenhum</option>
            {cards.map((card) => <option key={card.id} value={card.name}>{card.name}</option>)}
          </Select>
        </Field>
        <Field label="Categoria" optional>
          <Select {...bind('category')}>
            <option value="">Nenhuma</option>
            {categories.filter((category) => category.type !== 'income').map((category) => <option key={category.id} value={category.name}>{category.name}</option>)}
          </Select>
        </Field>
      </div>
      <Button type="submit" icon={Plus} className="w-full">Simular compra</Button>
    </form>
  )
}
