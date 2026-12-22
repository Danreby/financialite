import { Head, Link, useForm } from '@inertiajs/react'
import AuthAlert from '@/Components/auth/AuthAlert'
import AuthCard, { authLinkClass } from '@/Components/auth/AuthCard'
import { Button, Field, Input } from '@/Components/ui'
import { useCooldown } from '@/Hooks/useCooldown'
import GuestLayout from '@/Layouts/GuestLayout'
import { focusFirstError } from '@/Lib/formErrors'

export default function ForgotPassword({ status }) {
  const { data, setData, post, processing, errors } = useForm({ email: '' })
  // O servidor só aceita outro pedido para o mesmo e-mail depois de um minuto.
  const [wait, startWait] = useCooldown(60)

  const submit = (event) => {
    event.preventDefault()
    const form = event.currentTarget
    post(route('password.email'), { preserveState: true, onSuccess: startWait, onError: (failed) => focusFirstError(form, failed) })
  }

  return (
    <>
      <Head title="Recuperar senha" />
      <AuthCard
        title="Recuperar senha"
        subtitle="Informe seu e-mail e enviaremos um link para criar uma nova senha. Se você entra pelo Google, não precisa de senha."
        footer={<Link href={route('login')} className={authLinkClass}>Voltar para o login</Link>}
      >
        <form onSubmit={submit} noValidate className="space-y-4">
          {status && <AuthAlert variant="success">{status}</AuthAlert>}
          <Field label="E-mail" required error={errors.email}>
            <Input name="email" type="email" inputMode="email" autoComplete="email" spellCheck={false} autoFocus value={data.email} onChange={(event) => setData('email', event.target.value)} />
          </Field>
          <Button type="submit" loading={processing} disabled={wait > 0} className="w-full tabular-nums">
            {wait > 0 ? `Enviar de novo em ${wait} s` : status ? 'Enviar de novo' : 'Enviar link'}
          </Button>
        </form>
      </AuthCard>
    </>
  )
}

ForgotPassword.layout = (page) => <GuestLayout>{page}</GuestLayout>
