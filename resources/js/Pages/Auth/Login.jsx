import { useRef } from 'react'
import { Head, Link, useForm } from '@inertiajs/react'
import AuthAlert from '@/Components/auth/AuthAlert'
import AuthCard, { AuthDivider, authLinkClass } from '@/Components/auth/AuthCard'
import GoogleButton from '@/Components/auth/GoogleButton'
import { Button, Field, Input, PasswordField } from '@/Components/ui'
import useGoogleAuth from '@/Hooks/useGoogleAuth'
import GuestLayout from '@/Layouts/GuestLayout'
import { authErrorType } from '@/Lib/authErrors'
import { focusFirstError } from '@/Lib/formErrors'

export default function Login({ status, canResetPassword }) {
  const { data, setData, post, processing, errors, reset } = useForm({ email: '', password: '', remember: false })
  const google = useGoogleAuth('login', { theme: 'auto' })
  const googleRef = useRef(null)
  const errorType = authErrorType(errors.email)
  const googleOnly = errorType === 'google-only' || errorType === 'google-linked'

  const submit = (event) => {
    event.preventDefault()
    const form = event.currentTarget
    post(route('login'), {
      onFinish: () => reset('password'),
      onError: (failed) => focusFirstError(form, failed),
    })
  }

  return (
    <>
      <Head title="Entrar" />
      <AuthCard title="Entrar" footer={<>Não tem conta? <Link href={route('register')} className={authLinkClass}>Cadastre-se</Link></>}>
        {status && <AuthAlert variant="success" className="mb-5">{status}</AuthAlert>}

        <div ref={googleRef}>
          <GoogleButton containerRef={google.containerRef} status={google.status} onUnavailable={google.reportUnavailable} isLoading={google.isLoading} appearance={google.appearance} label="Fazer login com o Google" disabled={processing} />
        </div>
        <AuthDivider>ou use sua conta</AuthDivider>

        <form onSubmit={submit} noValidate className="space-y-4">
          {googleOnly && (
            <AuthAlert variant="warning" action={{ label: 'Ver o botão do Google', onClick: () => googleRef.current?.scrollIntoView({ block: 'center' }) }}>
              Esta conta foi criada com o Google e ainda não tem senha. Entre pelo Google.
            </AuthAlert>
          )}
          {errorType === 'throttle' && <AuthAlert>{errors.email}</AuthAlert>}

          <Field label="E-mail" required error={errorType ? undefined : errors.email}>
            <Input name="email" type="email" inputMode="email" autoComplete="username" spellCheck={false} autoFocus value={data.email} onChange={(event) => setData('email', event.target.value)} />
          </Field>
          <PasswordField name="password" error={errors.password} value={data.password} onChange={(event) => setData('password', event.target.value)} />

          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-sm">
            <label className="flex min-h-6 cursor-pointer select-none items-center gap-2 text-content-secondary">
              <input
                type="checkbox"
                name="remember"
                checked={data.remember}
                onChange={(event) => setData('remember', event.target.checked)}
                className="h-4 w-4 rounded border-line-strong bg-surface-sunken text-theme-accent focus:ring-2 focus:ring-theme-accent focus:ring-offset-2 focus:ring-offset-surface-raised"
              />
              Lembrar-me
            </label>
            {canResetPassword && <Link href={route('password.request')} className={authLinkClass}>Esqueceu a senha?</Link>}
          </div>

          <Button type="submit" loading={processing} className="w-full">Entrar</Button>
        </form>
      </AuthCard>
    </>
  )
}

Login.layout = (page) => <GuestLayout>{page}</GuestLayout>
