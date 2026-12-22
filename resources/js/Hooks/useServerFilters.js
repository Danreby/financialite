import { useCallback, useEffect, useRef, useState } from 'react'
import { router } from '@inertiajs/react'

const clean = (filters) => Object.fromEntries(Object.entries(filters).filter(([, value]) => value !== '' && value != null))

/**
 * Filtros que vivem na URL e são aplicados no servidor (visita do Inertia).
 * - `defaults`: valor de cada filtro quando está limpo.
 * - `initial`: filtros que o servidor devolveu (os da URL atual).
 * `setFilter` aplica depois de `delay` ms (a digitação na busca vira uma visita
 * só); `refresh` repete a visita com os filtros atuais.
 */
export default function useServerFilters({ url, defaults, initial = {}, delay = 300 }) {
  const [filters, setFilters] = useState(() =>
    Object.fromEntries(Object.entries(defaults).map(([key, value]) => [key, String(initial?.[key] ?? value)])),
  )
  const filtersRef = useRef(filters)
  const timer = useRef(null)

  const visit = useCallback(() => {
    clearTimeout(timer.current)
    router.get(url, clean(filtersRef.current), { preserveState: true, preserveScroll: true, replace: true })
  }, [url])

  const apply = useCallback(
    (next) => {
      filtersRef.current = next
      setFilters(next)
      clearTimeout(timer.current)
      timer.current = setTimeout(visit, delay)
    },
    [delay, visit],
  )

  useEffect(() => () => clearTimeout(timer.current), [])

  const setFilter = useCallback((key, value) => apply({ ...filtersRef.current, [key]: String(value ?? '') }), [apply])
  const reset = useCallback(() => apply({ ...defaults }), [apply]) // eslint-disable-line react-hooks/exhaustive-deps

  return {
    filters,
    setFilter,
    reset,
    refresh: visit,
    activeCount: Object.keys(defaults).filter((key) => filters[key] !== defaults[key]).length,
  }
}
