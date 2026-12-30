import { useState } from 'react'
import axios from 'axios'
import { errorMessage } from '@/Lib/formErrors'
import { toast } from 'react-toastify'
import useServerFilters from '@/Hooks/useServerFilters'

const DEFAULTS = {
  bank_user_id: '', category_id: '', type: '', status: '', recurring: '', search: '', month_key: '', order: 'created_desc',
}

const plural = (count, one, many) => (count === 1 ? one : many)

/** Filtros, totais e exclusão (com desfazer) da página de Transações. */
export default function useTransactions({ transactions, filters: initial, filterTotals }) {
  const list = Array.isArray(transactions?.data) ? transactions.data : []
  const server = useServerFilters({ url: route('transactions.index'), defaults: DEFAULTS, initial })
  const [toDelete, setToDelete] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const total = (key) => Number(filterTotals?.[key] ?? 0)
  const debit = total('debit_total')
  const credit = total('credit_total')
  const count = Number(filterTotals?.total_count ?? transactions?.total ?? list.length)

  const undo = async (id) => {
    try {
      await axios.post(route('transacoes.restore', id))
      toast.success('Transação restaurada.')
      server.refresh()
    } catch {
      toast.error('Não foi possível restaurar a transação.')
    }
  }

  const confirmDelete = async () => {
    if (!toDelete || deleting) return
    const { id, title } = toDelete
    setDeleting(true)
    try {
      await axios.delete(route('transacoes.destroy', id))
      toast.success(
        ({ closeToast }) => (
          <span className="flex items-center justify-between gap-3">
            <span className="min-w-0 truncate">“{title}” foi para a lixeira.</span>
            <button type="button" className="shrink-0 rounded-lg px-2 py-1 font-semibold underline underline-offset-2" onClick={() => { closeToast(); undo(id) }}>
              Desfazer
            </button>
          </span>
        ),
        { autoClose: 8000, closeOnClick: false },
      )
      server.refresh()
    } catch (error) {
      toast.error(errorMessage(error, 'Não foi possível remover a transação.'))
    } finally {
      setDeleting(false)
      setToDelete(null)
    }
  }

  return {
    ...server,
    list,
    totals: { count, debit, credit, sum: debit + credit, debitCount: total('debit_count'), creditCount: total('credit_count') },
    countLabel: `${count} ${plural(count, 'transação', 'transações')}`,
    toDelete,
    requestDelete: setToDelete,
    cancelDelete: () => !deleting && setToDelete(null),
    confirmDelete,
    deleting,
  }
}
