import { useState } from 'react'
import { Head, router } from '@inertiajs/react'
import { Landmark, Plus, TrendingUp, Wallet } from 'lucide-react'
import { toast } from 'react-toastify'
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout'
import FadeInContainer, { FadeInItem } from '@/Components/common/FadeInContainer'
import BalanceAdjustModal from '@/Components/system/bancos/BalanceAdjustModal'
import BankAccountCard from '@/Components/system/bancos/BankAccountCard'
import BankAccountForm from '@/Components/system/bancos/BankAccountForm'
import BankAccountStatementModal from '@/Components/system/bancos/BankAccountStatementModal'
import BankActivityFeed from '@/Components/system/bancos/BankActivityFeed'
import BankTransferForm from '@/Components/system/bancos/BankTransferForm'
import { Button, ConfirmDialog, EmptyState, PageHeader, StatCard } from '@/Components/ui'
import { errorMessage } from '@/Lib/formErrors'
import { bankAccountService } from '@/Services/bankService'

export default function Bancos({ stats, activity }) {
  const accounts = stats?.accounts ?? []
  // Um modal por vez: { type: 'form' | 'adjust' | 'statement' | 'delete', account, blocked }
  const [modal, setModal] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const close = () => setModal(null)
  const open = (type) => (account) => setModal({ type, account })
  const accountFor = (type) => (modal?.type === type ? modal.account : null)

  const refresh = (message) => {
    close()
    toast.success(message)
    router.reload({ only: ['stats', 'activity'], onError: () => toast.error('Os saldos mudaram, mas a tela não atualizou. Recarregue a página.') })
  }

  const remove = async () => {
    setDeleting(true)
    try {
      await bankAccountService.delete(modal.account.id)
      refresh('Conta excluída.')
    } catch (error) {
      if (error.response?.status === 422) setModal((current) => ({ ...current, blocked: errorMessage(error, 'Esta conta tem movimentações e não pode ser excluída.') }))
      else toast.error(errorMessage(error, 'Não foi possível excluir a conta.'))
    } finally {
      setDeleting(false)
    }
  }

  const toDelete = accountFor('delete')
  const blocked = toDelete && modal.blocked
  const newAccount = <Button icon={Plus} onClick={() => setModal({ type: 'form' })}>Nova conta</Button>
  const linked = accounts.reduce((sum, account) => sum + (account.income_count || 0), 0)

  return (
    <AuthenticatedLayout>
      <Head title="Bancos" />

      <FadeInContainer className="mx-auto w-full max-w-[1500px] space-y-5">
        <FadeInItem type="fast">
          <PageHeader title="Bancos" subtitle="Saldo de cada conta, extrato e transferências." actions={newAccount} />
        </FadeInItem>

        {accounts.length === 0 ? (
          <FadeInItem type="subtle" className="surface-card">
            <EmptyState icon={Landmark} title="Nenhuma conta bancária" text="Cadastre uma conta para acompanhar o saldo e pagar faturas com ela." action={newAccount} />
          </FadeInItem>
        ) : (
          <>
            <FadeInItem type="subtle" className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <StatCard highlight icon={Wallet} label="Saldo total" value={stats.total_balance} money />
              <StatCard icon={Landmark} label="Contas" value={stats.total_accounts} />
              <StatCard icon={TrendingUp} label="Receitas vinculadas" value={stats.total_incomes} money caption={`${linked} ${linked === 1 ? 'receita' : 'receitas'} por mês`} />
            </FadeInItem>

            <FadeInItem type="subtle">
              <ul aria-label="Contas bancárias" className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {accounts.map((account) => (
                  <BankAccountCard key={account.id} account={account} onStatement={open('statement')} onAdjust={open('adjust')} onDelete={open('delete')} />
                ))}
              </ul>
            </FadeInItem>

            <FadeInItem type="subtle" className={`grid grid-cols-1 items-start gap-5 ${accounts.length > 1 ? 'lg:grid-cols-[1.7fr_1fr]' : ''}`}>
              <BankActivityFeed activity={activity} />
              {accounts.length > 1 && <BankTransferForm accounts={accounts} onSuccess={() => refresh('Transferência feita.')} />}
            </FadeInItem>
          </>
        )}
      </FadeInContainer>

      <BankAccountForm isOpen={modal?.type === 'form'} onClose={close} onSuccess={() => refresh('Conta criada.')} />
      <BalanceAdjustModal isOpen={modal?.type === 'adjust'} onClose={close} account={accountFor('adjust')} onSuccess={() => refresh('Saldo atualizado.')} />
      <BankAccountStatementModal isOpen={modal?.type === 'statement'} onClose={close} account={accountFor('statement')} />
      <ConfirmDialog
        open={modal?.type === 'delete'}
        onClose={close}
        onConfirm={blocked ? () => open('statement')(toDelete) : remove}
        loading={deleting}
        tone={blocked ? 'neutral' : 'danger'}
        title={blocked ? 'Não dá para excluir esta conta' : 'Excluir conta'}
        confirmLabel={blocked ? 'Ver extrato' : 'Excluir'}
        cancelLabel={blocked ? 'Fechar' : 'Cancelar'}
        description={
          blocked
            ? `${blocked} Os lançamentos dela fazem parte do seu histórico e dos relatórios.`
            : `A conta “${toDelete?.bank_name ?? ''}” sai da lista e do saldo total. Não dá para desfazer.`
        }
      />
    </AuthenticatedLayout>
  )
}
