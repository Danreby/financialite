import { useState } from 'react'
import { router, usePage } from '@inertiajs/react'
import axios from 'axios'
import { Link2Off } from 'lucide-react'
import { toast } from 'react-toastify'
import GoogleButton from '@/Components/auth/GoogleButton'
import { Badge, Button, Card, ConfirmDialog } from '@/Components/ui'
import useGoogleAuth from '@/Hooks/useGoogleAuth'
import { errorMessage } from '@/Lib/formErrors'

function LinkGoogle() {
  const { containerRef, isLoading, status, appearance, reportUnavailable } = useGoogleAuth('link', { theme: 'auto' })
  return (
    <div className="max-w-sm">
      <GoogleButton containerRef={containerRef} status={status} onUnavailable={reportUnavailable} isLoading={isLoading} label="Continuar com o Google" appearance={appearance} />
    </div>
  )
}

export default function GoogleSettingsCard() {
  const { user } = usePage().props.auth
  const [confirming, setConfirming] = useState(false)
  const [unlinking, setUnlinking] = useState(false)

  const unlink = async () => {
    setUnlinking(true)
    try {
      await axios.delete(route('google.unlink'))
      toast.success('Conta Google desvinculada.')
      setConfirming(false)
      router.reload({ only: ['auth'] })
    } catch (error) {
      toast.error(errorMessage(error, 'Não foi possível desvincular a conta Google.'))
    } finally {
      setUnlinking(false)
    }
  }

  return (
    <Card title="Login com o Google" subtitle={user.google_linked ? undefined : 'Vincule sua conta Google para entrar sem digitar a senha.'}>
      {user.google_linked ? (
        <div className="flex flex-wrap items-center gap-3">
          {user.avatar && <img src={user.avatar} alt="" width={40} height={40} className="h-10 w-10 rounded-full" referrerPolicy="no-referrer" />}
          <div className="min-w-0 flex-1">
            <Badge tone="success">Vinculada</Badge>
            <p className="mt-1 text-sm text-content-muted">
              {user.has_password ? 'Você entra com o Google ou com a sua senha.' : 'Para desvincular, defina uma senha antes. Sem ela você perderia o acesso.'}
            </p>
          </div>
          {user.has_password && <Button variant="secondary" icon={Link2Off} onClick={() => setConfirming(true)}>Desvincular</Button>}
        </div>
      ) : (
        <LinkGoogle />
      )}
      <ConfirmDialog
        open={confirming}
        onClose={() => setConfirming(false)}
        onConfirm={unlink}
        loading={unlinking}
        title="Desvincular o Google"
        description="Você passa a entrar só com e-mail e senha. Dá para vincular de novo quando quiser."
        confirmLabel="Desvincular"
        loadingLabel="Desvinculando…"
      />
    </Card>
  )
}
