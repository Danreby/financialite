import { Head, Link, useForm } from '@inertiajs/react'
import AuthAlert from '@/Components/auth/AuthAlert'
import AuthCard, { AuthDivider, authLinkClass } from '@/Components/auth/AuthCard'
import GoogleButton from '@/Components/auth/GoogleButton'
import { Button, Field, Input, PasswordField } from '@/Components/ui'
import useGoogleAuth from '@/Hooks/useGoogleAuth'
import GuestLayout from '@/Layouts/GuestLayout'
import { authErrorType } from '@/Lib/authErrors'
import { focusFirstError } from '@/Lib/formErrors'
import { maskPhone } from '@/Lib/masks'

export default function Register() {
  const { data, setData, post, processing, errors, reset } = useForm({ name: '', email: '', phone: '', password: '', password_confirmation: '' })
  const google = useGoogleAuth('register', { theme: 'auto' })
  const errorType = authErrorType(errors.email)
  const bind = (key) => ({ name: key, value: data[key], onChange: (event) => setData(key, event.target.value) })

  const submit = (event) => {
    event.preventDefault()
    const form = event.currentTarget
    post(route('register'), {
      onFinish: () => reset('password', 'password_confirmation'),
      onError: (failed) => focusFirstError(form, failed),
    })
  }

  return (
    <>
      <Head title="Criar conta" />
      <AuthCard title="Criar conta" footer={<>Já tem conta? <Link href={route('login')} className={authLinkClass}>Entrar</Link></>}>
        <GoogleButton containerRef={google.containerRef} status={google.status} onUnavailable={google.reportUnavailable} isLoading={google.isLoading} appearance={google.appearance} label="Inscrever-se no Google" disabled={processing} />
        <AuthDivider>ou use seus dados</AuthDivider>

        <form onSubmit={submit} noValidate className="space-y-4">
          {errorType === 'google-linked' && <AuthAlert variant="warning" action={{ label: 'Ir para o login', href: route('login') }}>Este e-mail já tem conta, criada com o Google.</AuthAlert>}
          {errorType === 'registered' && <AuthAlert variant="info" action={{ label: 'Ir para o login', href: route('login') }}>Este e-mail já está cadastrado.</AuthAlert>}
          {errorType === 'throttle' && <AuthAlert>{errors.email}</AuthAlert>}

          <Field label="Nome" required error={errors.name}>
            <Input autoComplete="name" autoFocus maxLength={255} {...bind('name')} />
          </Field>
          <Field label="E-mail" required error={errorType ? undefined : errors.email}>
            <Input type="email" inputMode="email" autoComplete="email" spellCheck={false} maxLength={255} {...bind('email')} />
          </Field>
          <Field label="Telefone" optional error={errors.phone}>
            <Input type="tel" inputMode="tel" autoComplete="tel-national" placeholder="(11) 91234-5678" {...bind('phone')} onChange={(event) => setData('phone', maskPhone(event.target.value))} />
          </Field>
          <PasswordField autoComplete="new-password" helper="Pelo menos 8 caracteres." error={errors.password} {...bind('password')} />
          <PasswordField label="Repita a senha" autoComplete="new-password" error={errors.password_confirmation} {...bind('password_confirmation')} />

          <Button type="submit" loading={processing} className="w-full">Criar conta</Button>
        </form>
      </AuthCard>
    </>
  )
}

Register.layout = (page) => <GuestLayout>{page}</GuestLayout>
