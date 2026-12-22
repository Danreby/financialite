import { useRef, useState } from 'react'
import { useForm, usePage } from '@inertiajs/react'
import { Download, Trash2 } from 'lucide-react'
import Modal from '@/Components/common/Modal'
import { Button, Card, Field, Input, PasswordField } from '@/Components/ui'
import { downloadExport } from '@/Lib/downloadExport'

/** Quem tem senha confirma com ela; conta só com Google digita o próprio e-mail. */
function DeleteAccountModal({ open, onClose }) {
  const hasPassword = usePage().props.auth.user.has_password
  const { data, setData, delete: destroy, processing, errors, reset, clearErrors } = useForm({ password: '', email: '' })
  const inputRef = useRef(null)
  const field = hasPassword ? 'password' : 'email'

  const close = () => {
    clearErrors()
    reset()
    onClose()
  }

  const submit = (event) => {
    event.preventDefault()
    destroy(route('profile.destroy'), { preserveScroll: true, onError: () => inputRef.current?.focus() })
  }

  const control = { ref: inputRef, name: field, value: data[field], onChange: (event) => setData(field, event.target.value) }

  return (
    <Modal isOpen={open} onClose={processing ? undefined : close} maxWidth="md" title="Excluir sua conta" initialFocus={inputRef}>
      <form onSubmit={submit} noValidate className="space-y-4">
        <p className="text-sm leading-6 text-content-secondary">
          Transações, cartões, bancos, contas, rendas e metas são apagados na hora e não dá para recuperar. Se quiser guardar uma cópia, baixe a planilha antes.
        </p>
        {hasPassword ? (
          <PasswordField label="Sua senha" error={errors.password} {...control} />
        ) : (
          <Field label="Digite seu e-mail para confirmar" required error={errors.email}>
            <Input type="email" autoComplete="off" spellCheck={false} {...control} />
          </Field>
        )}
        <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={close} disabled={processing}>Cancelar</Button>
          <Button type="submit" variant="danger" loading={processing} disabled={!data[field]}>Excluir minha conta</Button>
        </div>
      </form>
    </Modal>
  )
}

export default function DataCard() {
  const [exporting, setExporting] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const exportAll = async () => {
    setExporting(true)
    await downloadExport(route('reports.export.detailed'), {}, 'relatorio_financeiro_detalhado.xlsx')
    setExporting(false)
  }

  return (
    <Card title="Seus dados">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <p className="text-sm font-medium text-content-primary">Baixar tudo em planilha</p>
          <p className="text-sm text-content-muted">Um arquivo do Excel com todas as suas transações e as análises por mês, cartão e categoria.</p>
        </div>
        <Button variant="secondary" icon={Download} loading={exporting} onClick={exportAll}>Baixar planilha</Button>
      </div>
      <div className="mt-5 flex flex-col gap-3 border-t border-line pt-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <p className="text-sm font-medium text-content-primary">Excluir conta</p>
          <p className="text-sm text-content-muted">Apaga sua conta e tudo que está nela, para sempre.</p>
        </div>
        <Button variant="danger" icon={Trash2} onClick={() => setDeleting(true)}>Excluir conta</Button>
      </div>
      <DeleteAccountModal open={deleting} onClose={() => setDeleting(false)} />
    </Card>
  )
}
