import { useCallback, useEffect, useState } from 'react'
import axios from 'axios'

/**
 * Busca os dados de um mês. O resultado guarda de que mês é: enquanto o novo
 * não chega (ou se falha), `data` é null, nunca os números do mês anterior.
 */
export function useMonthData(routeName, monthKey, enabled = true) {
  const [result, setResult] = useState({ key: null, data: null, error: null })
  const [tick, setTick] = useState(0)

  useEffect(() => {
    if (!enabled) return undefined
    const controller = new AbortController()
    setResult({ key: null, data: null, error: null })
    axios
      .get(route(routeName), { params: { month_key: monthKey }, signal: controller.signal })
      .then((response) => setResult({ key: monthKey, data: response.data, error: null }))
      .catch((error) => {
        if (!axios.isCancel(error)) setResult({ key: monthKey, data: null, error: 'Confira sua conexão e tente outra vez.' })
      })
    return () => controller.abort()
  }, [routeName, monthKey, enabled, tick])

  const current = result.key === monthKey
  return {
    data: current ? result.data : null,
    error: current ? result.error : null,
    loading: enabled && !current,
    refetch: useCallback(() => setTick((value) => value + 1), []),
  }
}
