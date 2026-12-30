import { useMemo, useState } from 'react'
import { router } from '@inertiajs/react'
import axios from 'axios'
import { errorMessage } from '@/Lib/formErrors'
import { toast } from 'react-toastify'
import useServerFilters from '@/Hooks/useServerFilters'
import { closestMonthKey, sortMonthlyGroups } from '@/Lib/months'

const DEFAULTS = { bank_user_id: '', category_id: '' }

const reloadMonths = () => router.reload({ only: ['monthlyGroups', 'debitAccounts'] })

/** Estado da página de Fatura: filtros, mês escolhido e recarga depois de mudanças. */
export default function useFatura({ monthlyGroups, bankAccounts, filters: initial, currentMonthKey }) {
  const months = useMemo(() => sortMonthlyGroups(monthlyGroups), [monthlyGroups])
  const { filters, setFilter } = useServerFilters({ url: route('fatura.index'), defaults: DEFAULTS, initial, delay: 0 })

  // Guarda só a escolha do usuário. Se um filtro tira esse mês da lista, vale o mais próximo dele.
  const [chosenMonth, setChosenMonth] = useState(null)
  const selectedMonthKey = closestMonthKey(months, chosenMonth ?? currentMonthKey)

  const [savingDueDay, setSavingDueDay] = useState(false)

  const saveDueDay = async (cardUserId, dueDay) => {
    setSavingDueDay(true)
    try {
      await axios.patch(route('cards.update-due-day', cardUserId), { due_day: dueDay })
      toast.success('Dia de vencimento atualizado.')
      router.reload({ only: ['bankAccounts'] })
      return true
    } catch (error) {
      toast.error(errorMessage(error, 'Não foi possível atualizar o dia de vencimento.'))
      return false
    } finally {
      setSavingDueDay(false)
    }
  }

  return {
    months,
    filters,
    setFilter,
    selectedGroup: months.find((month) => month.month_key === selectedMonthKey) ?? null,
    selectMonth: setChosenMonth,
    openMonthKey: closestMonthKey(months, currentMonthKey),
    selectedAccount: bankAccounts.find((account) => String(account.id) === filters.bank_user_id) ?? null,
    savingDueDay,
    saveDueDay,
    refresh: reloadMonths,
  }
}
