import { useEffect, useState } from 'react'
import { toast } from 'react-toastify'
import Autocomplete from '@/Components/common/inputs/Autocomplete'
import Modal from '@/Components/common/Modal'
import { Button, Field, MoneyInput } from '@/Components/ui'
import { errorMessage, fieldErrors } from '@/Lib/formErrors'
import { bankAccountService } from '@/Services/bankService'

export default function BankAccountForm({ isOpen, onClose, onSuccess }) {
  const [banks, setBanks] = useState([])
  const [bankId, setBankId] = useState('')
  const [balance, setBalance] = useState('')
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!isOpen) return undefined
    let cancelled = false
    setBankId('')
    setBalance('')
    setErrors({})
    bankAccountService
      .listBanks()
      .then((data) => !cancelled && setBanks((data ?? []).map((bank) => ({ value: String(bank.id), label: bank.name }))))
      .catch(() => !cancelled && toast.error('Não foi possível carregar a lista de bancos.'))
    return () => {
      cancelled = true
    }
  }, [isOpen])

  const submit = async (event) => {
    event.preventDefault()
    if (saving) return
    if (!bankId) return setErrors({ bank_id: 'Escolha um banco.' })

    setSaving(true)
    setErrors({})
    try {
      await bankAccountService.create({ bank_id: Number(bankId), balance: Number(balance) || 0 })
      onSuccess()
    } catch (error) {
      const fields = fieldErrors(error)
      setErrors(Object.keys(fields).length > 0 ? fields : { bank_id: errorMessage(error, 'Não foi possível criar a conta.') })
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={saving ? undefined : onClose} title="Nova conta bancária" maxWidth="sm">
      <form onSubmit={submit} className="space-y-4" noValidate>
        <Field label="Banco" required error={errors.bank_id}>
          <Autocomplete options={banks} value={bankId} onChange={setBankId} placeholder="Buscar banco" name="bank_id" />
        </Field>
        <Field label="Saldo atual" error={errors.balance} helper="Quanto há na conta hoje.">
          <MoneyInput value={balance} onValueChange={setBalance} />
        </Field>
        <div className="flex justify-end gap-2 pt-1">
          <Button variant="secondary" onClick={onClose} disabled={saving}>Cancelar</Button>
          <Button type="submit" loading={saving}>Criar conta</Button>
        </div>
      </form>
    </Modal>
  )
}
