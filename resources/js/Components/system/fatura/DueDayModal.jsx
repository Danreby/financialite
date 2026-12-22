import { useEffect, useState } from 'react'
import Modal from '@/Components/common/Modal'
import { Button, Field, Input } from '@/Components/ui'

/** Define o dia de vencimento do cartão filtrado na Fatura. */
export default function DueDayModal({ open, onClose, account, saving, onSave }) {
  const [day, setDay] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    if (open) {
      setDay(account?.due_day ? String(account.due_day) : '')
      setError('')
    }
  }, [open, account])

  const submit = async (event) => {
    event.preventDefault()
    const value = Number(day)
    if (!Number.isInteger(value) || value < 1 || value > 31) {
      setError('Informe um dia entre 1 e 31.')
      return
    }
    if (await onSave(account.id, value)) onClose()
  }

  return (
    <Modal isOpen={open} onClose={saving ? undefined : onClose} maxWidth="sm" title="Dia de vencimento">
      <form onSubmit={submit} noValidate className="space-y-5">
        <Field label={`Dia em que vence a fatura do ${account?.name ?? 'cartão'}`} error={error} helper="De 1 a 31. Em meses mais curtos vale o último dia.">
          <Input
            inputMode="numeric"
            maxLength={2}
            value={day}
            onChange={(event) => {
              setDay(event.target.value.replace(/\D/g, ''))
              setError('')
            }}
          />
        </Field>
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={onClose} disabled={saving}>Cancelar</Button>
          <Button type="submit" loading={saving}>{saving ? 'Salvando…' : 'Salvar dia'}</Button>
        </div>
      </form>
    </Modal>
  )
}
