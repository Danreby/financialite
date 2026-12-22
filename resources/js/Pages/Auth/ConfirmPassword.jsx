import { Head, useForm } from '@inertiajs/react'
import AuthCard from '@/Components/auth/AuthCard'
import { Button, PasswordField } from '@/Components/ui'
import GuestLayout from '@/Layouts/GuestLayout'
import { focusFirstError } from '@/Lib/formErrors'

export default function ConfirmPassword() {
  const { data, setData, post, processing, errors, reset } = useForm({ password: '' })

  const submit = (event) => {
    event.preventDefault()
    const form = event.currentTarget
    post(route('password.confirm'), { onFinish: () => reset('password'), onError: (failed) => focusFirstError(form, failed) })
  }

  return (
    <>
      <Head title="Confirmar senha" />
      <AuthCard title="Confirme sua senha" subtitle="Esta parte do app é protegida. Digite sua senha para continuar.">
        <form onSubmit={submit} noValidate className="space-y-4">
          <PasswordField name="password" autoFocus error={errors.password} value={data.password} onChange={(event) => setData('password', event.target.value)} />
          <Button type="submit" loading={processing} className="w-full">Continuar</Button>
        </form>
      </AuthCard>
    </>
  )
}

ConfirmPassword.layout = (page) => <GuestLayout>{page}</GuestLayout>
