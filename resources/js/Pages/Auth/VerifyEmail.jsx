import { Head, Link, useForm, usePage } from '@inertiajs/react'
import AuthAlert from '@/Components/auth/AuthAlert'
import AuthCard, { authLinkClass } from '@/Components/auth/AuthCard'
import { Button } from '@/Components/ui'
import { useCooldown } from '@/Hooks/useCooldown'
import GuestLayout from '@/Layouts/GuestLayout'

export default function VerifyEmail({ status }) {
  const email = usePage().props.auth?.user?.email
  const { post, processing } = useForm({})
  const [wait, startWait] = useCooldown(60)

  const submit = (event) => {
    event.preventDefault()
    post(route('verification.send'), { preserveState: true, onSuccess: startWait })
  }

  return (
    <>
      <Head title="Confirmar e-mail" />
      <AuthCard
        title="Confirme seu e-mail"
        subtitle={<>Enviamos um link para {email ? <strong className="break-words font-semibold text-content-primary">{email}</strong> : 'o seu e-mail'}. Abra o link para liberar sua conta.</>}
        footer={<>E-mail errado? <Link href={route('logout')} method="post" as="button" className={authLinkClass}>Sair desta conta</Link></>}
      >
        <div className="space-y-4">
          {status === 'verification-link-sent' && <AuthAlert variant="success">Enviamos um novo link.</AuthAlert>}
          <p className="text-sm text-content-muted">Não chegou? Confira a caixa de spam antes de pedir outro.</p>
          <Button as={Link} href={route('dashboard')} className="w-full">Já confirmei</Button>
          <form onSubmit={submit}>
            <Button type="submit" variant="secondary" loading={processing} disabled={wait > 0} className="w-full tabular-nums">
              {wait > 0 ? `Enviar de novo em ${wait} s` : 'Enviar outro link'}
            </Button>
          </form>
        </div>
      </AuthCard>
    </>
  )
}

VerifyEmail.layout = (page) => <GuestLayout>{page}</GuestLayout>
