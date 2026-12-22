import { useEffect, useState } from 'react'
import axios from 'axios'
import { toast } from 'react-toastify'
import Modal from '@/Components/common/Modal'
import { Button, Field, MoneyInput } from '@/Components/ui'
import { errorMessage, fieldErrors } from '@/Lib/formErrors'
import { formatCurrencyBRL } from '@/Lib/formatters'

const SHORTCUTS = [50, 100, 200, 500]

/** Guarda (`kind="deposit"`) ou retira dinheiro de uma meta. */
export default function GoalMoveModal({ goal, kind, onClose, onSuccess }) {
  const [amount, setAmount] = useState('')
  const [error, setError] = useState(null)
  const [saving, setSaving] = useState(false)
  const deposit = kind === 'deposit'
  const limit = deposit ? goal?.remaining : goal?.current_amount

  useEffect(() => {
    setAmount('')
    setError(null)
  }, [goal, kind])

  if (!goal) return null

  const submit = async (event) => {
    event.preventDefault()
    if (saving) return
    if (!(Number(amount) > 0)) return setError('Informe um valor maior que zero.')
    if (!deposit && Number(amount) > goal.current_amount) return setError(`A meta tem ${formatCurrencyBRL(goal.current_amount)} guardados.`)

    setSaving(true)
    setError(null)
    try {
      await axios.post(route(deposit ? 'savings.deposit' : 'savings.withdraw', goal.id), { amount: Number(amount) })
      toast.success(deposit ? 'Valor guardado na meta.' : 'Valor retirado da meta.')
      onClose()
      onSuccess?.()
    } catch (failure) {
      setError(fieldErrors(failure).amount ?? errorMessage(failure, 'Não foi possível salvar. Tente de novo.'))
    } finally {
      setSaving(false)
    }
  }

  const options = [...SHORTCUTS.filter((value) => value < limit).map((value) => [value, formatCurrencyBRL(value)]), [limit, deposit ? 'O que falta' : 'Tudo']].filter(([value]) => value > 0)

  return (
    <Modal isOpen onClose={saving ? undefined : onClose} maxWidth="sm" title={deposit ? 'Guardar na meta' : 'Retirar da meta'} description={goal.title}>
      <form className="space-y-4" onSubmit={submit} noValidate>
        <Field label="Valor" required error={error} helper={deposit ? `Faltam ${formatCurrencyBRL(goal.remaining)} para completar.` : `Guardado: ${formatCurrencyBRL(goal.current_amount)}.`}>
          <MoneyInput value={amount} onValueChange={setAmount} />
        </Field>
        <div className="flex flex-wrap gap-2">
          {options.map(([value, label]) => <Button key={label} variant="secondary" size="sm" onClick={() => setAmount(value)}>{label}</Button>)}
        </div>
        <p className="text-xs text-content-muted">Só o valor da meta muda. O saldo das suas contas continua igual.</p>
        <div className="flex justify-end gap-2 pt-1">
          <Button variant="secondary" onClick={onClose} disabled={saving}>Cancelar</Button>
          <Button type="submit" loading={saving}>{deposit ? 'Guardar' : 'Retirar'}</Button>
        </div>
      </form>
    </Modal>
  )
}
