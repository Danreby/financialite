import { useState } from 'react'
import { ArrowLeftRight } from 'lucide-react'
import { Button, Card, Field, Input, MoneyInput, Select } from '@/Components/ui'
import { errorMessage, fieldErrors } from '@/Lib/formErrors'
import { formatCurrencyBRL } from '@/Lib/formatters'
import { bankTransferService } from '@/Services/bankService'

const EMPTY = { from: '', to: '', amount: '', description: '' }

export default function BankTransferForm({ accounts = [], onSuccess }) {
  const [form, setForm] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const set = (changes) => setForm((current) => ({ ...current, ...changes }))

  const options = (list) => list.map((account) => (
    <option key={account.id} value={account.id}>{account.bank_name} ({formatCurrencyBRL(account.balance)})</option>
  ))

  const submit = async (event) => {
    event.preventDefault()
    if (saving) return
    const missing = {
      ...(!form.from && { from_bank_user_id: 'Escolha a conta de origem.' }),
      ...(!form.to && { to_bank_user_id: 'Escolha a conta de destino.' }),
      ...(!(Number(form.amount) > 0) && { amount: 'Informe um valor maior que zero.' }),
    }
    setErrors(missing)
    if (Object.keys(missing).length > 0) return

    setSaving(true)
    try {
      await bankTransferService.create({
        from_bank_user_id: Number(form.from),
        to_bank_user_id: Number(form.to),
        amount: form.amount,
        description: form.description.trim() || null,
      })
      setForm(EMPTY)
      onSuccess()
    } catch (error) {
      const fields = fieldErrors(error)
      setErrors(Object.keys(fields).length > 0 ? fields : { general: errorMessage(error, 'Não foi possível fazer a transferência.') })
    } finally {
      setSaving(false)
    }
  }

  return (
    <Card title="Transferir entre contas">
      <form onSubmit={submit} className="space-y-4" noValidate>
        <Field label="De" error={errors.from_bank_user_id}>
          <Select value={form.from} onChange={(event) => set({ from: event.target.value, ...(event.target.value === form.to && { to: '' }) })}>
            <option value="">Escolha a conta</option>
            {options(accounts)}
          </Select>
        </Field>
        <Field label="Para" error={errors.to_bank_user_id}>
          <Select value={form.to} onChange={(event) => set({ to: event.target.value })}>
            <option value="">Escolha a conta</option>
            {options(accounts.filter((account) => String(account.id) !== form.from))}
          </Select>
        </Field>
        <Field label="Valor" error={errors.amount}>
          <MoneyInput value={form.amount} onValueChange={(amount) => set({ amount })} />
        </Field>
        <Field label="Descrição" optional error={errors.description}>
          <Input maxLength={500} value={form.description} onChange={(event) => set({ description: event.target.value })} />
        </Field>
        {errors.general && <p role="alert" className="text-sm font-medium text-danger-strong">{errors.general}</p>}
        <Button type="submit" className="w-full" icon={ArrowLeftRight} loading={saving}>Transferir</Button>
      </form>
    </Card>
  )
}
