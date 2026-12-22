import { useEffect, useState } from 'react'
import { ReceiptText, TriangleAlert } from 'lucide-react'
import LedgerRow from './LedgerRow'
import Modal from '@/Components/common/Modal'
import { Button, EmptyState, Skeleton } from '@/Components/ui'
import { bankAccountService } from '@/Services/bankService'

export default function BankAccountStatementModal({ isOpen, onClose, account }) {
  const [state, setState] = useState({ entries: null, failed: false })
  const [attempt, setAttempt] = useState(0)
  const accountId = isOpen ? account?.id : null

  useEffect(() => {
    if (!accountId) return undefined
    let cancelled = false
    setState({ entries: null, failed: false })
    bankAccountService
      .ledger(accountId)
      .then((data) => !cancelled && setState({ entries: data?.data ?? [], failed: false }))
      .catch(() => !cancelled && setState({ entries: null, failed: true }))
    return () => {
      cancelled = true
    }
  }, [accountId, attempt])

  const { entries, failed } = state

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Extrato: ${account?.bank_name ?? 'conta'}`} maxWidth="lg">
      {failed ? (
        <div role="alert">
          <EmptyState icon={TriangleAlert} title="Não foi possível carregar o extrato" text="Confira sua conexão e tente outra vez." action={<Button onClick={() => setAttempt((value) => value + 1)}>Tentar de novo</Button>} />
        </div>
      ) : !entries ? (
        <div aria-busy="true" className="space-y-3">
          <span className="sr-only">Carregando extrato</span>
          {[0, 1, 2, 3].map((row) => <Skeleton key={row} shape="block" className="h-12 w-full" />)}
        </div>
      ) : entries.length === 0 ? (
        <EmptyState icon={ReceiptText} title="Nenhuma movimentação" text="Esta conta ainda não tem lançamentos no extrato." />
      ) : (
        <ul className="divide-y divide-line">
          {entries.map((entry) => <LedgerRow key={entry.id} entry={entry} showBalance />)}
        </ul>
      )}
    </Modal>
  )
}
