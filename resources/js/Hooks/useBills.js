import { useMemo, useState } from 'react'
import axios from 'axios'
import { toast } from 'react-toastify'
import { billStats, defaultDueDate, filterBills, groupBills } from '@/Lib/bills'

const messageFrom = (error, fallback) => error.response?.data?.error ?? error.response?.data?.message ?? fallback

/** Lista, filtros e ações de Contas a pagar. */
export default function useBills(initialBills) {
  const [bills, setBills] = useState(initialBills)
  const [filter, setFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [busyId, setBusyId] = useState(null)

  // Único lugar que recarrega a lista. Devolve a lista nova, ou null se falhar.
  const reload = async () => {
    try {
      const { data } = await axios.get(route('bills.index'))
      const fresh = Array.isArray(data) ? data : (data?.data ?? [])
      setBills(fresh)
      return fresh
    } catch (error) {
      toast.error(messageFrom(error, 'Não foi possível atualizar a lista de contas.'))
      return null
    }
  }

  const run = async (bill, request, success, fallback) => {
    setBusyId(bill.id)
    try {
      await request()
      toast.success(success)
      await reload()
      return true
    } catch (error) {
      toast.error(messageFrom(error, fallback))
      return false
    } finally {
      setBusyId(null)
    }
  }

  const stats = useMemo(() => billStats(bills), [bills])
  const visible = useMemo(() => filterBills(bills, { filter, search }), [bills, filter, search])
  const groups = useMemo(() => groupBills(visible), [visible])

  return {
    bills,
    stats,
    visible,
    groups,
    filter,
    setFilter,
    search,
    setSearch,
    busyId,
    reload,
    toggle: (bill) =>
      run(bill, () => axios.patch(route('bills.toggle', bill.id)), bill.status === 'active' ? 'Conta desativada.' : 'Conta ativada.', 'Não foi possível mudar a situação da conta.'),
    remove: (bill) => run(bill, () => axios.delete(route('bills.destroy', bill.id)), 'Conta removida.', 'Não foi possível remover a conta.'),
    toPay: (bill) => ({ ...bill, due_date: defaultDueDate(bill) }),
  }
}
