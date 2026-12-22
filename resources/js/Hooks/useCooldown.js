import { useCallback, useEffect, useState } from 'react'

/** Contagem regressiva em segundos: `[restante, iniciar]`. Serve para liberar um reenvio. */
export function useCooldown(seconds = 60) {
  const [left, setLeft] = useState(0)

  useEffect(() => {
    if (left <= 0) return undefined
    const timer = setTimeout(() => setLeft(left - 1), 1000)
    return () => clearTimeout(timer)
  }, [left])

  return [left, useCallback(() => setLeft(seconds), [seconds])]
}
