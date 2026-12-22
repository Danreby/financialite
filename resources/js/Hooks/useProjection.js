import { useCallback, useEffect, useState } from 'react'
import axios from 'axios'

/** Meses já comprometidos, calculados no servidor. Ao trocar o período, mantém o anterior até chegar o novo. */
export function useProjection(meses) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [tick, setTick] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    setLoading(true)
    setError(null)
    axios
      .get(route('projecao.data'), { params: { meses }, signal: controller.signal })
      .then((response) => {
        setData(response.data)
        setLoading(false)
      })
      .catch((err) => {
        if (axios.isCancel(err)) return
        setError('Confira sua conexão e tente outra vez.')
        setLoading(false)
      })
    return () => controller.abort()
  }, [meses, tick])

  return { data, loading, error, refetch: useCallback(() => setTick((value) => value + 1), []) }
}
