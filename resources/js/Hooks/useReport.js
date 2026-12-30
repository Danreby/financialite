import { useCallback, useEffect, useRef, useState } from 'react'
import axios from 'axios'
import { errorMessage } from '@/Lib/formErrors'
import { toast } from 'react-toastify'

const EMPTY = { bank_user_id: '', category_id: '', year: '', search: '' }

const clean = (filters) => Object.fromEntries(Object.entries(filters).filter(([, value]) => value !== ''))

/** Filtros e números da tela Relatórios. Tudo é somado no servidor. */
export default function useReport() {
  const [filters, setFilters] = useState(EMPTY)
  const [params, setParams] = useState({})
  const [report, setReport] = useState(null)
  const [loading, setLoading] = useState(true)
  const [failed, setFailed] = useState(false)
  const [tick, setTick] = useState(0)
  const [period, setPeriod] = useState(null)
  const periodRequest = useRef(0)

  // A digitação na busca vira uma requisição só.
  useEffect(() => {
    const timer = setTimeout(() => setParams(clean(filters)), 300)
    return () => clearTimeout(timer)
  }, [filters])

  useEffect(() => {
    const controller = new AbortController()
    setLoading(true)
    setFailed(false)
    axios
      .get(route('reports.data'), { params, signal: controller.signal })
      .then(({ data }) => {
        setReport(data)
        setLoading(false)
      })
      .catch((error) => {
        if (axios.isCancel(error)) return
        setFailed(true)
        setLoading(false)
      })
    return () => controller.abort()
  }, [params, tick])

  const openPeriod = useCallback(
    async (month) => {
      const request = ++periodRequest.current
      setPeriod({ ...month, transactions: null })
      try {
        const { data } = await axios.get(route('reports.month'), { params: { ...params, month: month.key } })
        if (request === periodRequest.current) setPeriod({ ...month, transactions: data.transactions })
      } catch (error) {
        if (request !== periodRequest.current) return
        setPeriod(null)
        toast.error(errorMessage(error, 'Não foi possível abrir este mês.'))
      }
    },
    [params],
  )

  const closePeriod = useCallback(() => {
    periodRequest.current += 1
    setPeriod(null)
  }, [])

  return {
    filters,
    setFilter: (key, value) => setFilters((current) => ({ ...current, [key]: value })),
    reset: () => setFilters(EMPTY),
    activeCount: Object.values(filters).filter(Boolean).length,
    params: clean(filters),
    report,
    loading,
    failed,
    refresh: () => setTick((value) => value + 1),
    period,
    openPeriod,
    closePeriod,
  }
}
