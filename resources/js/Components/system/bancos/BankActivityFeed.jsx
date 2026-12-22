import { useEffect, useState } from 'react'
import { ReceiptText } from 'lucide-react'
import { toast } from 'react-toastify'
import LedgerRow from './LedgerRow'
import { Button, Card, EmptyState } from '@/Components/ui'
import { errorMessage } from '@/Lib/formErrors'
import { bankAccountService } from '@/Services/bankService'

/** Primeira página vem da tela; as seguintes são buscadas sob demanda. */
export default function BankActivityFeed({ activity }) {
  const [older, setOlder] = useState({ entries: [], page: 1 })
  const [loading, setLoading] = useState(false)

  useEffect(() => setOlder({ entries: [], page: 1 }), [activity])

  const entries = [...(activity?.data ?? []), ...older.entries]
  const total = activity?.total ?? entries.length

  const loadMore = async () => {
    setLoading(true)
    try {
      const page = older.page + 1
      const data = await bankAccountService.activity({ page, per_page: 15 })
      setOlder((current) => ({ entries: [...current.entries, ...(data?.data ?? [])], page }))
    } catch (error) {
      toast.error(errorMessage(error, 'Não foi possível carregar mais movimentações.'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card title="Atividade recente" subtitle={total > 0 ? `${total} ${total === 1 ? 'movimentação' : 'movimentações'}` : undefined}>
      {entries.length === 0 ? (
        <EmptyState icon={ReceiptText} title="Nenhuma movimentação ainda" text="Quando entrar, sair ou for transferido dinheiro, aparece aqui." />
      ) : (
        <>
          <ul className="divide-y divide-line">
            {entries.map((entry) => <LedgerRow key={entry.id} entry={entry} />)}
          </ul>
          {older.page < (activity?.last_page ?? 1) && (
            <Button variant="secondary" size="sm" className="mt-3" loading={loading} onClick={loadMore}>Carregar mais</Button>
          )}
        </>
      )}
    </Card>
  )
}
