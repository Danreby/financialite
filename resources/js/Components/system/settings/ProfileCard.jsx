import { useForm, usePage } from '@inertiajs/react'
import { toast } from 'react-toastify'
import { Button, Card, Field, Input } from '@/Components/ui'
import { maskPhone } from '@/Lib/masks'

const month = (iso) => new Date(`${iso}T00:00:00`).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })

export default function ProfileCard({ memberSince }) {
  const { user } = usePage().props.auth
  const { data, setData, patch, errors, processing, isDirty, setDefaults } = useForm({ name: user.name, email: user.email, phone: maskPhone(user.phone) })
  const emailChanged = data.email.trim().toLowerCase() !== user.email.toLowerCase()

  const submit = (event) => {
    event.preventDefault()
    patch(route('profile.update'), {
      preserveScroll: true,
      onSuccess: () => {
        setDefaults()
        toast.success('Perfil atualizado.')
      },
    })
  }

  return (
    <Card title="Perfil" subtitle={memberSince ? `Conta criada em ${month(memberSince)}.` : undefined}>
      <form onSubmit={submit} noValidate className="grid gap-4 sm:grid-cols-2">
        <Field label="Nome" required error={errors.name} className="sm:col-span-2">
          <Input name="name" autoComplete="name" maxLength={255} value={data.name} onChange={(event) => setData('name', event.target.value)} />
        </Field>
        <Field label="E-mail" required error={errors.email} helper={emailChanged ? 'Depois de salvar, confirme o novo endereço pelo link que vamos enviar.' : undefined}>
          <Input name="email" type="email" autoComplete="email" spellCheck={false} maxLength={255} value={data.email} onChange={(event) => setData('email', event.target.value)} />
        </Field>
        <Field label="Telefone" optional error={errors.phone}>
          <Input name="phone" type="tel" inputMode="tel" autoComplete="tel-national" placeholder="(11) 91234-5678" value={data.phone} onChange={(event) => setData('phone', maskPhone(event.target.value))} />
        </Field>
        <div className="flex justify-end sm:col-span-2">
          <Button type="submit" loading={processing} disabled={!isDirty}>Salvar perfil</Button>
        </div>
      </form>
    </Card>
  )
}
