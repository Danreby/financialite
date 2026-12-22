import { useEffect, useState } from 'react'
import axios from 'axios'
import { toast } from 'react-toastify'
import Modal from '@/Components/common/Modal'
import { Button, Field, Input, MoneyInput, SegmentedControl, Select, Switch } from '@/Components/ui'
import { INCOME_TYPES } from '@/Constants/incomeTypes'
import { toISODate } from '@/Lib/dates'
import { errorMessage, fieldErrors } from '@/Lib/formErrors'

const KINDS = [
  { value: 'recurring', label: 'Todo mês' },
  { value: 'once', label: 'Uma vez só' },
]

const initialForm = (income, oneTime) => ({
  title: income?.title ?? '',
  description: income?.description ?? '',
  amount: income ? Number(income.amount) : '',
  type: income?.type ?? (oneTime ? 'pix' : 'salary'),
  recurring: income ? income.is_recurring !== false : !oneTime,
  dayType: income?.payment_day_type ?? 'fixed',
  day: String(income?.payment_day_value ?? 1),
  receivedAt: income ? (income.received_at ?? '').slice(0, 10) : toISODate(),
  cardId: String(income?.bank_user_id ?? ''),
  accountId: String(income?.bank_account_id ?? ''),
  active: income?.is_active ?? true,
})

/**
 * Cria ou edita (com `income`) uma renda mensal ou uma entrada avulsa.
 * `oneTime` só escolhe o que vem marcado ao criar.
 */
export default function IncomeForm({ isOpen, onClose, onSuccess, income = null, oneTime = false, bankAccounts = [], bankAccountsList = [] }) {
  const editing = Boolean(income)
  const [form, setForm] = useState(() => initialForm(income, oneTime))
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const set = (key) => (value) => setForm((current) => ({ ...current, [key]: value }))
  const bind = (key) => ({ value: form[key], onChange: (event) => set(key)(event.target.value) })

  useEffect(() => {
    if (!isOpen) return
    setForm(initialForm(income, oneTime))
    setErrors({})
  }, [isOpen, income, oneTime])

  const submit = async (event) => {
    event.preventDefault()
    if (saving) return

    const missing = {}
    if (form.title.trim().length < 2) missing.title = 'Informe um título com pelo menos 2 letras.'
    if (!(Number(form.amount) > 0)) missing.amount = 'Informe um valor maior que zero.'
    if (Object.keys(missing).length) return setErrors(missing)

    const payload = {
      title: form.title.trim(),
      description: form.description.trim() || null,
      amount: Number(form.amount),
      type: form.type,
      is_recurring: form.recurring,
      is_active: form.active,
      bank_user_id: form.cardId ? Number(form.cardId) : null,
      bank_account_id: form.accountId ? Number(form.accountId) : null,
      payment_day_type: form.recurring ? form.dayType : 'fixed',
      payment_day_value: form.recurring ? Number(form.day) : 1,
      ...(!form.recurring && { received_at: form.receivedAt || null }),
    }

    setSaving(true)
    setErrors({})
    try {
      const { data } = editing ? await axios.put(route('incomes.update', income.id), payload) : await axios.post(route('incomes.store'), payload)
      toast.success(editing ? 'Renda atualizada.' : form.recurring ? 'Renda cadastrada.' : 'Entrada registrada.')
      onClose?.()
      onSuccess?.(data)
    } catch (error) {
      const fields = fieldErrors(error)
      setErrors(fields)
      if (Object.keys(fields).length === 0) toast.error(errorMessage(error, 'Não foi possível salvar a renda.'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={saving ? undefined : onClose} maxWidth="lg" title={editing ? 'Editar renda' : oneTime ? 'Nova entrada' : 'Nova renda'}>
      <form className="space-y-4" onSubmit={submit} noValidate>
        <SegmentedControl fullWidth label="Com que frequência entra" options={KINDS} value={form.recurring ? 'recurring' : 'once'} onChange={(kind) => set('recurring')(kind === 'recurring')} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Título" required error={errors.title}>
            <Input maxLength={255} placeholder={form.recurring ? 'Salário' : 'Venda do celular'} {...bind('title')} />
          </Field>
          <Field label="Valor" required error={errors.amount}>
            <MoneyInput value={form.amount} onValueChange={set('amount')} />
          </Field>
          <Field label="Tipo" required error={errors.type}>
            <Select {...bind('type')}>
              {INCOME_TYPES.map((type) => <option key={type.value} value={type.value}>{type.label}</option>)}
            </Select>
          </Field>
          {!form.recurring && (
            <Field label="Data de recebimento" error={errors.received_at}>
              <Input type="date" max={toISODate()} {...bind('receivedAt')} />
            </Field>
          )}
          {form.recurring && (
            <div className="grid grid-cols-[1fr_5rem] gap-2">
              <Field label="Cai no" error={errors.payment_day_type}>
                <Select {...bind('dayType')}>
                  <option value="fixed">Dia do mês</option>
                  <option value="business_day">Dia útil</option>
                </Select>
              </Field>
              <Field label="Dia" required error={errors.payment_day_value}>
                <Input type="number" inputMode="numeric" min={1} max={form.dayType === 'fixed' ? 31 : 25} {...bind('day')} />
              </Field>
            </div>
          )}
          <Field
            label="Conta bancária"
            optional
            error={errors.bank_account_id}
            helper={!editing && !form.recurring && form.accountId ? 'O valor entra no saldo desta conta ao salvar.' : undefined}
          >
            <Select {...bind('accountId')}>
              <option value="">Nenhuma</option>
              {bankAccountsList.map((account) => <option key={account.id} value={account.id}>{account.name}</option>)}
            </Select>
          </Field>
          {bankAccounts.length > 0 && (
            <Field label="Cartão" optional error={errors.bank_user_id}>
              <Select {...bind('cardId')}>
                <option value="">Nenhum</option>
                {bankAccounts.map((card) => <option key={card.id} value={card.id}>{card.name}</option>)}
              </Select>
            </Field>
          )}
        </div>
        <Field label="Descrição" optional error={errors.description}>
          <Input maxLength={1000} {...bind('description')} />
        </Field>
        {form.recurring && <Switch label="Renda ativa" description="Desligada, ela deixa de contar na renda mensal." checked={form.active} onChange={set('active')} />}
        <div className="flex justify-end gap-2 pt-1">
          <Button variant="secondary" onClick={onClose} disabled={saving}>Cancelar</Button>
          <Button type="submit" loading={saving}>{editing ? 'Salvar' : form.recurring ? 'Cadastrar renda' : 'Registrar entrada'}</Button>
        </div>
      </form>
    </Modal>
  )
}
