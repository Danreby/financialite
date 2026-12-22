import { useState } from 'react'
import { Head, router } from '@inertiajs/react'
import axios from 'axios'
import { CalendarClock, CreditCard, Gauge, Plus, ReceiptText } from 'lucide-react'
import { toast } from 'react-toastify'
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout'
import FadeInContainer, { FadeInItem } from '@/Components/common/FadeInContainer'
import CardForm from '@/Components/system/CardForm'
import CreditCardItem from '@/Components/system/cartoes/CreditCardItem'
import { Button, ConfirmDialog, EmptyState, PageHeader, StatCard } from '@/Components/ui'
import { daysUntilDayOfMonth } from '@/Lib/dates'
import { errorMessage } from '@/Lib/formErrors'

const inDays = (days) => (days === 0 ? 'Hoje' : days === 1 ? 'Amanhã' : `Em ${days} dias`)

export default function Cartoes({ bankAccounts: cards = [] }) {
  // { type: 'form' | 'delete', card }
  const [modal, setModal] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const close = () => setModal(null)
  const refresh = () => router.reload({ only: ['bankAccounts'] })

  const remove = async () => {
    setDeleting(true)
    try {
      // O vínculo é apagado pelo id do cartão (card_id), não pelo do vínculo (id).
      await axios.delete(route('cards.destroy', modal.card.card_id))
      toast.success('Cartão removido.')
      close()
      refresh()
    } catch (error) {
      toast.error(errorMessage(error, 'Não foi possível remover o cartão.'))
    } finally {
      setDeleting(false)
    }
  }

  const sorted = [...cards].sort((a, b) => (daysUntilDayOfMonth(a.due_day) ?? 99) - (daysUntilDayOfMonth(b.due_day) ?? 99))
  const next = sorted.find((card) => daysUntilDayOfMonth(card.due_day) !== null)
  const used = cards.reduce((sum, card) => sum + Number(card.used_limit || 0), 0)
  const withLimit = cards.filter((card) => Number(card.credit_limit) > 0)
  const available = withLimit.reduce((sum, card) => sum + Number(card.credit_limit) - Number(card.used_limit || 0), 0)
  const newCard = <Button icon={Plus} onClick={() => setModal({ type: 'form', card: null })}>Adicionar cartão</Button>

  return (
    <AuthenticatedLayout>
      <Head title="Cartões" />

      <FadeInContainer className="mx-auto w-full max-w-[1500px] space-y-5">
        <FadeInItem type="fast">
          <PageHeader title="Cartões" subtitle="Fechamento, vencimento e limite de cada cartão." actions={newCard} />
        </FadeInItem>

        {cards.length === 0 ? (
          <FadeInItem type="subtle" className="surface-card">
            <EmptyState icon={CreditCard} title="Nenhum cartão" text="Adicione um cartão para lançar compras no crédito e acompanhar a fatura." action={newCard} />
          </FadeInItem>
        ) : (
          <>
            <FadeInItem type="subtle" className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <StatCard highlight icon={ReceiptText} label="Compras em aberto" value={used} money caption="Parcelas a pagar, sem contar recorrentes" />
              <StatCard
                icon={Gauge}
                label="Limite livre"
                value={withLimit.length > 0 ? available : 'Sem limite cadastrado'}
                money={withLimit.length > 0}
                caption={withLimit.length > 0 && withLimit.length < cards.length ? `${withLimit.length} de ${cards.length} cartões têm limite` : undefined}
              />
              <StatCard icon={CalendarClock} label="Próximo vencimento" value={next ? inDays(daysUntilDayOfMonth(next.due_day)) : 'Não definido'} caption={next?.name} />
            </FadeInItem>

            <FadeInItem type="subtle">
              <ul aria-label="Cartões" className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
                {sorted.map((card) => (
                  <CreditCardItem key={card.id} card={card} onEdit={(item) => setModal({ type: 'form', card: item })} onDelete={(item) => setModal({ type: 'delete', card: item })} />
                ))}
              </ul>
            </FadeInItem>
          </>
        )}
      </FadeInContainer>

      <CardForm isOpen={modal?.type === 'form'} card={modal?.type === 'form' ? modal.card : null} onClose={close} onSuccess={refresh} />
      <ConfirmDialog
        open={modal?.type === 'delete'}
        onClose={close}
        onConfirm={remove}
        loading={deleting}
        loadingLabel="Removendo…"
        title="Remover cartão"
        confirmLabel="Remover"
        description={`“${modal?.type === 'delete' ? modal.card.name : ''}” sai da sua conta. As compras já lançadas nele continuam no histórico.`}
      />
    </AuthenticatedLayout>
  )
}
