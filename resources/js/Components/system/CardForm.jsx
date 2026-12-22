import { useEffect, useState } from 'react'
import axios from 'axios'
import { toast } from 'react-toastify'
import Autocomplete from '@/Components/common/inputs/Autocomplete'
import Modal from '@/Components/common/Modal'
import { Button, Field, Input, MoneyInput, Select } from '@/Components/ui'
import { CARD_BRANDS } from '@/Constants/cardBrands'
import { errorMessage, fieldErrors } from '@/Lib/formErrors'

const initialForm = (card) => ({
  card_id: '',
  due_day: card?.due_day ?? '',
  closing_day: card?.closing_day ?? '',
  brand: card?.brand ?? '',
  credit_limit: card?.credit_limit != null ? Number(card.credit_limit) : '',
  description: card?.description ?? '',
})

const validDay = (value) => Number.isInteger(Number(value)) && value >= 1 && value <= 31

/** Vincula um cartão ou, com `card`, edita um já vinculado. */
export default function CardForm({ isOpen, onClose, onSuccess, card = null }) {
  const editing = Boolean(card)
  const [cards, setCards] = useState([])
  const [form, setForm] = useState(() => initialForm(card))
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const bind = (key) => ({ value: form[key], onChange: (event) => setForm((current) => ({ ...current, [key]: event.target.value })) })
  const bindDay = (key) => ({ ...bind(key), onChange: (event) => setForm((current) => ({ ...current, [key]: event.target.value.replace(/\D/g, '').slice(0, 2) })) })
  const setValue = (key) => (value) => setForm((current) => ({ ...current, [key]: value }))

  useEffect(() => {
    if (!isOpen) return undefined
    setForm(initialForm(card))
    setErrors({})
    if (editing) return undefined
    let cancelled = false
    axios
      .get(route('cards.list'))
      .then(({ data }) => !cancelled && setCards((data ?? []).map((item) => ({ value: String(item.id), label: item.name }))))
      .catch(() => !cancelled && toast.error('Não foi possível carregar a lista de cartões.'))
    return () => {
      cancelled = true
    }
  }, [isOpen, card, editing])

  const submit = async (event) => {
    event.preventDefault()
    if (saving) return

    const found = {}
    if (!editing && !form.card_id) found.card_id = 'Escolha um cartão.'
    for (const key of ['due_day', 'closing_day']) {
      const empty = form[key] === ''
      if ((empty && !editing) || (!empty && !validDay(form[key]))) found[key] = 'Informe um dia de 1 a 31.'
    }
    setErrors(found)
    if (Object.keys(found).length > 0) return

    const payload = {
      due_day: form.due_day === '' ? null : Number(form.due_day),
      closing_day: form.closing_day === '' ? null : Number(form.closing_day),
      brand: form.brand || null,
      description: form.description.trim() || null,
      credit_limit: Number(form.credit_limit) || null,
    }

    setSaving(true)
    try {
      const { data } = editing
        ? await axios.patch(route('cards.update-due-day', card.id), payload)
        : await axios.post(route('cards.attach'), { ...payload, card_id: form.card_id })
      if (data?.already_attached) toast.info(data.message || 'Este cartão já está na sua conta.')
      else toast.success(editing ? 'Cartão atualizado.' : 'Cartão adicionado.')
      onClose?.()
      onSuccess?.(data?.card_user ?? data)
    } catch (error) {
      const fields = fieldErrors(error)
      setErrors(fields)
      if (Object.keys(fields).length === 0) toast.error(errorMessage(error, 'Não foi possível salvar o cartão.'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={saving ? undefined : onClose} maxWidth="md" title={editing ? 'Editar cartão' : 'Adicionar cartão'} description={card?.name}>
      <form className="space-y-4" onSubmit={submit} noValidate>
        {!editing && (
          <Field label="Cartão" required error={errors.card_id}>
            <Autocomplete options={cards} value={form.card_id} onChange={setValue('card_id')} placeholder="Buscar cartão" name="card_id" />
          </Field>
        )}
        <div className="grid grid-cols-2 gap-3">
          <Field label="Dia do fechamento" required={!editing} error={errors.closing_day}>
            <Input inputMode="numeric" placeholder="3" {...bindDay('closing_day')} />
          </Field>
          <Field label="Dia do vencimento" required={!editing} error={errors.due_day}>
            <Input inputMode="numeric" placeholder="10" {...bindDay('due_day')} />
          </Field>
        </div>
        <Field label="Limite" optional error={errors.credit_limit} helper="Com o limite, a tela mostra quanto dele já está comprometido.">
          <MoneyInput value={form.credit_limit} onValueChange={setValue('credit_limit')} />
        </Field>
        <Field label="Bandeira" optional error={errors.brand}>
          <Select {...bind('brand')}>
            <option value="">Sem bandeira</option>
            {Object.entries(CARD_BRANDS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </Select>
        </Field>
        <Field label="Observações" optional error={errors.description}>
          <Input maxLength={255} {...bind('description')} />
        </Field>
        <div className="flex justify-end gap-2 pt-1">
          <Button variant="secondary" onClick={onClose} disabled={saving}>Cancelar</Button>
          <Button type="submit" loading={saving}>{editing ? 'Salvar' : 'Adicionar cartão'}</Button>
        </div>
      </form>
    </Modal>
  )
}
