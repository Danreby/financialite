import { useCallback, useEffect, useState } from 'react'
import axios from 'axios'
import { errorMessage } from '@/Lib/formErrors'
import { monthToDate } from '@/Lib/dates'
import { sanitizeFilterParams } from '@/Utils/security'

const defaultFilters = () => ({ ...monthToDate(), bankUserId: '', categoryId: '', type: '' })

/** Extrato do período. Começa no mês atual; cada troca de filtro cancela a busca anterior. */
export function useExtratoData() {
  const [filters, setFilters] = useState(defaultFilters)
  const [data, setData] = useState({ days: [], incomes: [], summary: null })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [tick, setTick] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    setLoading(true)
    setError(null)

    const timer = setTimeout(async () => {
      try {
        const response = await axios.get(route('extrato.data'), {
          params: sanitizeFilterParams({
            start_date: filters.startDate,
            end_date: filters.endDate,
            bank_user_id: filters.bankUserId,
            category_id: filters.categoryId,
            type: filters.type,
          }),
          timeout: 10000,
          signal: controller.signal,
        })
        setData({ days: response.data?.transactions ?? [], incomes: response.data?.incomes ?? [], summary: response.data?.summary ?? null })
        setLoading(false)
      } catch (err) {
        if (axios.isCancel(err)) return
        setError(errorMessage(err, 'Confira sua conexão e tente outra vez.'))
        setLoading(false)
      }
    }, 300)

    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [filters, tick])

  const defaults = defaultFilters()

  return {
    ...data,
    loading,
    error,
    filters,
    isDefault: Object.keys(defaults).every((key) => filters[key] === defaults[key]),
    count: data.days.reduce((sum, day) => sum + (day.transactions?.length ?? 0), 0),
    updateFilters: useCallback((changes) => setFilters((current) => ({ ...current, ...changes })), []),
    resetFilters: useCallback(() => setFilters(defaultFilters()), []),
    refetch: useCallback(() => setTick((value) => value + 1), []),
  }
}
