import { useEffect, useState } from 'react'
import Modal from '@/Components/common/Modal'
import { Button, Field, MoneyInput, SegmentedControl } from '@/Components/ui'
import { errorMessage, fieldErrors } from '@/Lib/formErrors'
import { formatCurrencyBRL } from '@/Lib/formatters'
import { bankAccountService } from '@/Services/bankService'

const MODES = [
  { value: 'add', label: 'Adicionar' },
  { value: 'subtract', label: 'Subtrair' },
  { value: 'set', label: 'Definir' },
]
const LABELS = { add: 'Valor a adicionar', subtract: 'Valor a subtrair', set: 'Novo saldo' }

/** Soma, subtrai ou define o saldo. As três formas viram um ajuste manual no extrato. */
export default function BalanceAdjustModal({ isOpen, onClose, account, onSuccess }) {
  const [mode, setMode] = useState('add')
  const [amount, setAmount] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!isOpen) return
    setMode('add')
    setAmount('')
    setError('')
  }, [isOpen])

  const current = Number(account?.balance) || 0
  const value = Number(amount) || 0
  const next = Math.round((mode === 'set' ? value : mode === 'add' ? current + value : current - value) * 100) / 100

  const submit = async (event) => {
    event.preventDefault()
    if (saving) return
    if (mode !== 'set' && value <= 0) return setError('Informe um valor maior que zero.')
    if (mode === 'subtract' && value > current) return setError('O valor é maior que o saldo atual.')

    setSaving(true)
    setError('')
    try {
      await bankAccountService.update(account.id, { balance: next })
      onSuccess()
    } catch (err) {
      setError(fieldErrors(err).balance ?? errorMessage(err, 'Não foi possível atualizar o saldo.'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={saving ? undefined : onClose} title="Ajustar saldo" description={account?.bank_name} maxWidth="sm">
      <form onSubmit={submit} className="space-y-5" noValidate>
        <SegmentedControl fullWidth label="Tipo de ajuste" options={MODES} value={mode} onChange={(value) => { setMode(value); setError('') }} />
        <Field label={LABELS[mode]} error={error}>
          <MoneyInput value={amount} onValueChange={setAmount} />
        </Field>
        <dl className="grid grid-cols-2 gap-3 rounded-chip bg-surface-sunken p-3">
          <div>
            <dt className="text-xs text-content-muted">Saldo atual</dt>
            <dd className="text-sm font-semibold tabular-nums text-content-primary">{formatCurrencyBRL(current)}</dd>
          </div>
          <div aria-live="polite">
            <dt className="text-xs text-content-muted">Vai ficar</dt>
            <dd className={`text-sm font-semibold tabular-nums ${next < 0 ? 'text-danger-strong' : 'text-content-primary'}`}>{formatCurrencyBRL(next)}</dd>
          </div>
        </dl>
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose} disabled={saving}>Cancelar</Button>
          <Button type="submit" loading={saving}>Salvar saldo</Button>
        </div>
      </form>
    </Modal>
  )
}
