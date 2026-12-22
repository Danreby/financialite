import { Head, Link, useForm } from '@inertiajs/react'
import AuthAlert from '@/Components/auth/AuthAlert'
import AuthCard, { authLinkClass } from '@/Components/auth/AuthCard'
import { Button, PasswordField } from '@/Components/ui'
import GuestLayout from '@/Layouts/GuestLayout'
import { focusFirstError } from '@/Lib/formErrors'

export default function ResetPassword({ token, email }) {
  const { data, setData, post, processing, errors, reset } = useForm({ token, email, password: '', password_confirmation: '' })
  const linkError = errors.token ?? errors.email
  const bind = (key) => ({ name: key, value: data[key], error: errors[key], onChange: (event) => setData(key, event.target.value) })

  const submit = (event) => {
    event.preventDefault()
    const form = event.currentTarget
    post(route('password.store'), {
      onFinish: () => reset('password', 'password_confirmation'),
      onError: (failed) => focusFirstError(form, failed),
    })
  }

  return (
    <>
      <Head title="Criar nova senha" />
      <AuthCard title="Criar nova senha" subtitle={email ? `Para a conta ${email}.` : undefined} footer={<Link href={route('login')} className={authLinkClass}>Voltar para o login</Link>}>
        <form onSubmit={submit} noValidate className="space-y-4">
          {linkError && <AuthAlert action={{ label: 'Pedir outro link', href: route('password.request') }}>{linkError}</AuthAlert>}
          {/* Escondido: diz ao gerenciador de senhas de qual conta é a senha nova. */}
          <input type="email" autoComplete="username" value={email ?? ''} readOnly hidden />
          <PasswordField label="Nova senha" autoComplete="new-password" autoFocus helper="Pelo menos 8 caracteres." {...bind('password')} />
          <PasswordField label="Repita a nova senha" autoComplete="new-password" {...bind('password_confirmation')} />
          <Button type="submit" loading={processing} className="w-full">Salvar nova senha</Button>
        </form>
      </AuthCard>
    </>
  )
}

ResetPassword.layout = (page) => <GuestLayout>{page}</GuestLayout>
