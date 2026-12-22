import { useState } from 'react'
import { router } from '@inertiajs/react'
import axios from 'axios'
import { LogOut, Monitor, Smartphone } from 'lucide-react'
import { toast } from 'react-toastify'
import { Badge, Button, Card, ConfirmDialog } from '@/Components/ui'
import { errorMessage } from '@/Lib/formErrors'

const lastSeen = (iso) => new Date(iso).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })
const isPhone = (device) => /Android|iPhone|iPad/.test(device)

/** Navegadores com a conta aberta; o aplicativo não aparece na lista, mas também é desconectado. */
export default function SessionsCard({ sessions = [] }) {
  const [confirming, setConfirming] = useState(false)
  const [ending, setEnding] = useState(false)

  const endOthers = async () => {
    setEnding(true)
    try {
      await axios.delete(route('settings.sessions.destroy'))
      toast.success('Você saiu dos outros aparelhos.')
      setConfirming(false)
      router.reload({ only: ['sessions'] })
    } catch (error) {
      toast.error(errorMessage(error, 'Não foi possível sair dos outros aparelhos.'))
    } finally {
      setEnding(false)
    }
  }

  return (
    <Card title="Onde sua conta está aberta" subtitle="Não reconhece algum aparelho? Saia de todos os outros e troque a senha.">
      {sessions.length > 0 && (
        <ul className="mb-4 divide-y divide-line">
          {sessions.map((session, index) => {
            const Icon = isPhone(session.device) ? Smartphone : Monitor
            return (
              <li key={index} className="flex items-center gap-3 py-3 first:pt-0">
                <span className="icon-chip"><Icon aria-hidden="true" /></span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-content-primary">{session.device}</p>
                  <p className="text-xs text-content-muted">{[session.ip, session.current ? null : `último acesso em ${lastSeen(session.last_active)}`].filter(Boolean).join(' · ')}</p>
                </div>
                {session.current && <Badge tone="success">Este aparelho</Badge>}
              </li>
            )
          })}
        </ul>
      )}
      <Button variant="secondary" icon={LogOut} onClick={() => setConfirming(true)}>Sair dos outros aparelhos</Button>
      <ConfirmDialog
        open={confirming}
        onClose={() => setConfirming(false)}
        onConfirm={endOthers}
        loading={ending}
        title="Sair dos outros aparelhos"
        description="Os outros navegadores e o aplicativo do celular vão pedir login de novo. Este aparelho continua conectado."
        confirmLabel="Sair dos outros"
        loadingLabel="Saindo…"
      />
    </Card>
  )
}
