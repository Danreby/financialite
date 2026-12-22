import { useRef } from 'react'
import { useForm, usePage } from '@inertiajs/react'
import { toast } from 'react-toastify'
import { Button, Card, PasswordField } from '@/Components/ui'

const EMPTY = { current_password: '', password: '', password_confirmation: '' }

/** Troca a senha ou, em conta criada só com o Google, define a primeira. */
export default function PasswordCard() {
  const hasPassword = usePage().props.auth.user.has_password
  const { data, setData, submit, errors, reset, processing } = useForm(EMPTY)
  const currentRef = useRef(null)
  const newRef = useRef(null)
  const bind = (key) => ({ name: key, value: data[key], error: errors[key], onChange: (event) => setData(key, event.target.value) })

  const save = (event) => {
    event.preventDefault()
    submit(hasPassword ? 'put' : 'post', route(hasPassword ? 'password.update' : 'password.set'), {
      preserveScroll: true,
      onSuccess: () => {
        reset()
        toast.success(hasPassword ? 'Senha alterada.' : 'Senha definida. Agora você também entra com e-mail e senha.')
      },
      onError: (failed) => (failed.current_password ? currentRef : newRef).current?.focus(),
    })
  }

  return (
    <Card title={hasPassword ? 'Trocar senha' : 'Definir senha'} subtitle={hasPassword ? undefined : 'Sua conta foi criada com o Google. Com uma senha, você entra das duas formas.'}>
      <form onSubmit={save} noValidate className="grid gap-4 sm:grid-cols-2">
        {hasPassword && (
          <div className="sm:col-span-2 sm:w-1/2 sm:pr-2">
            <PasswordField ref={currentRef} label="Senha atual" {...bind('current_password')} />
          </div>
        )}
        <PasswordField ref={newRef} label="Nova senha" autoComplete="new-password" helper="Pelo menos 8 caracteres." {...bind('password')} />
        <PasswordField label="Repita a nova senha" autoComplete="new-password" {...bind('password_confirmation')} />
        <div className="flex justify-end sm:col-span-2">
          <Button type="submit" loading={processing} disabled={!data.password || !data.password_confirmation}>{hasPassword ? 'Trocar senha' : 'Definir senha'}</Button>
        </div>
      </form>
    </Card>
  )
}
