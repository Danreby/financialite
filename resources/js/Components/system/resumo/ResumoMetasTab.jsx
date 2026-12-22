import { useState } from 'react'
import { router } from '@inertiajs/react'
import axios from 'axios'
import { Flag, PiggyBank, Plus, Target } from 'lucide-react'
import { toast } from 'react-toastify'
import GoalCard from '@/Components/system/savings/GoalCard'
import GoalForm from '@/Components/system/savings/GoalForm'
import GoalMoveModal from '@/Components/system/savings/GoalMoveModal'
import { Button, ConfirmDialog, EmptyState, StatCard } from '@/Components/ui'
import { errorMessage } from '@/Lib/formErrors'
import { formatCurrencyBRL } from '@/Lib/formatters'

/** Metas de economia: não mudam com o mês escolhido na página. */
export default function ResumoMetasTab({ goals = [], summary = {} }) {
  // { type: 'form' | 'deposit' | 'withdraw' | 'delete', goal }
  const [modal, setModal] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const open = (type) => (goal = null) => setModal({ type, goal })
  const close = () => setModal(null)
  const refresh = () => router.reload({ only: ['savingsGoals', 'savingsSummary'] })
  const moving = modal?.type === 'deposit' || modal?.type === 'withdraw'

  const remove = async () => {
    setDeleting(true)
    try {
      await axios.delete(route('savings.destroy', modal.goal.id))
      toast.success('Meta excluída.')
      close()
      refresh()
    } catch (error) {
      toast.error(errorMessage(error, 'Não foi possível excluir a meta.'))
    } finally {
      setDeleting(false)
    }
  }

  const newGoal = <Button icon={Plus} onClick={() => open('form')()}>Nova meta</Button>
  const completed = goals.filter((goal) => goal.is_completed).length

  return (
    <div className="space-y-4">
      {goals.length === 0 ? (
        <section className="surface-card">
          <EmptyState icon={Target} title="Nenhuma meta ainda" text="Crie uma meta para uma viagem ou uma reserva e acompanhe quanto falta." action={newGoal} />
        </section>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <StatCard highlight label="Total guardado" icon={PiggyBank} money value={summary.total_saved ?? 0} caption={`de ${formatCurrencyBRL(summary.total_target ?? 0)} nas metas`} />
            <StatCard label="Falta juntar" icon={Target} money value={Math.max((summary.total_target ?? 0) - (summary.total_saved ?? 0), 0)} />
            <StatCard label="Metas concluídas" icon={Flag} value={`${completed} de ${goals.length}`} />
          </div>
          <div className="flex justify-end">{newGoal}</div>
          <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {goals.map((goal) => <GoalCard key={goal.id} goal={goal} onEdit={open('form')} onDelete={open('delete')} onDeposit={open('deposit')} onWithdraw={open('withdraw')} />)}
          </ul>
        </>
      )}

      <GoalForm isOpen={modal?.type === 'form'} goal={modal?.type === 'form' ? modal.goal : null} onClose={close} onSuccess={refresh} />
      <GoalMoveModal goal={moving ? modal.goal : null} kind={modal?.type} onClose={close} onSuccess={refresh} />
      <ConfirmDialog
        open={modal?.type === 'delete'}
        onClose={close}
        onConfirm={remove}
        loading={deleting}
        title="Excluir meta"
        description={`“${modal?.type === 'delete' ? modal.goal.title : ''}” e o registro do valor guardado somem. O saldo das suas contas não muda.`}
      />
    </div>
  )
}
