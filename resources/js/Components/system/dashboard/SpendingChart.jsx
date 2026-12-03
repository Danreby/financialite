import { useCallback, useMemo, useState } from 'react'
import { LineChart as LineChartIcon } from 'lucide-react'
import { Card, EmptyState, LineChart, MoneyText, Skeleton } from '@/Components/ui'
import { creditOf, debitOf } from '@/Lib/dashboard'

/*
 * Crédito é a série da paleta (área em degradê, traço mais grosso): o cartão é
 * o centro do produto. Débito é a série neutra, sem área. As duas se separam
 * pela luz, o que resiste ao daltonismo (validado nas 7 paletas × 2 modos).
 */
const SERIES = [
  { key: 'credit', name: 'Crédito', color: 'rgb(var(--chart-1))', fill: true, width: 2.5 },
  { key: 'debit', name: 'Débito', color: 'rgb(var(--chart-neutral))', fill: false, width: 2 },
]

const shortMonth = (label = '') => label.split(' ')[0]

/** Legenda que liga e desliga cada série. Pelo menos uma fica sempre visível. */
function SeriesLegend({ shown, onToggle }) {
  const onlyOne = Object.values(shown).filter(Boolean).length === 1
  return (
    <div role="group" aria-label="Séries do gráfico" className="flex items-center gap-1">
      {SERIES.map((s) => {
        const on = shown[s.key]
        const locked = on && onlyOne
        return (
          <button
            key={s.key}
            type="button"
            aria-pressed={on}
            disabled={locked}
            title={locked ? 'Pelo menos uma série fica no gráfico' : on ? `Esconder ${s.name.toLowerCase()}` : `Mostrar ${s.name.toLowerCase()}`}
            onClick={() => onToggle(s.key)}
            className={
              'inline-flex h-8 items-center gap-2 rounded-chip border px-2.5 text-xs font-medium transition-[background-color,border-color,color] duration-150 ease-out ' +
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme-accent disabled:cursor-default ' +
              (on
                ? 'border-line bg-surface-sunken text-content-primary hover:border-line-strong disabled:hover:border-line'
                : 'border-transparent text-content-muted hover:bg-surface-sunken hover:text-content-secondary')
            }
          >
            <span
              aria-hidden="true"
              className="h-[3px] w-4 rounded-full transition-opacity duration-150"
              style={{ background: s.color, opacity: on ? 1 : 0.35 }}
            />
            {s.name}
          </button>
        )
      })}
    </div>
  )
}

/**
 * "Gastos mensais": crédito e débito em duas linhas (LineChart do kit), com
 * grade de valores e o total na dica. A legenda liga e desliga cada série; a
 * escala se ajusta às visíveis. Clicar num mês (ou Enter) escolhe o mês de
 * "Maiores gastos"; clicar de novo volta ao mês vigente.
 */
export default function SpendingChart({ data = [], loading = false, selectedMonth, onMonthClick, className = '' }) {
  const [shown, setShown] = useState({ credit: true, debit: true })

  const labels = useMemo(() => data.map((m) => shortMonth(m.month_label)), [data])
  const fullLabels = useMemo(() => data.map((m) => m.month_label), [data])
  const credit = useMemo(() => data.map(creditOf), [data])
  const debit = useMemo(() => data.map(debitOf), [data])
  const series = useMemo(
    () => SERIES.map((s) => ({ ...s, data: s.key === 'credit' ? credit : debit, hidden: !shown[s.key] })),
    [credit, debit, shown],
  )
  const selectedIndex = selectedMonth ? data.findIndex((m) => m.month_key === selectedMonth) : -1
  const visibleNames = SERIES.filter((s) => shown[s.key]).map((s) => s.name.toLowerCase()).join(' e ')

  const toggle = useCallback((key) => {
    setShown((current) => {
      const next = { ...current, [key]: !current[key] }
      return Object.values(next).some(Boolean) ? next : current
    })
  }, [])
  const select = useCallback((i) => {
    const key = data[i]?.month_key
    if (key) onMonthClick?.(key)
  }, [data, onMonthClick])

  return (
    <Card
      title="Gastos mensais"
      subtitle={data.length ? `Crédito e débito nos últimos ${data.length} meses` : 'Evolução dos seus gastos'}
      actions={data.length && !loading ? <SeriesLegend shown={shown} onToggle={toggle} /> : null}
      className={className}
      aria-busy={loading || undefined}
    >
      {loading ? (
        <div className="aspect-[640/220] max-h-[240px] w-full">
          <span className="sr-only">Carregando gráfico</span>
          <Skeleton shape="block" className="h-full w-full" />
        </div>
      ) : !data.length ? (
        <EmptyState icon={LineChartIcon} title="Sem gastos para mostrar" text="Registre transações para acompanhar a evolução mês a mês." />
      ) : (
        <>
          <p className="mb-4 text-xs text-content-muted">
            {selectedIndex >= 0
              ? `${data[selectedIndex].month_label} está em Maiores gastos. Escolha o mesmo mês de novo para voltar ao atual.`
              : 'Clique num mês (ou use as setas e Enter) para ver os maiores gastos dele.'}
          </p>
          <LineChart
            series={series}
            labels={labels}
            tooltipLabels={fullLabels}
            label={`Gastos mensais, ${visibleNames}, últimos ${data.length} meses`}
            showTotal
            selectedIndex={selectedIndex}
            onSelect={onMonthClick ? select : undefined}
            tickCount={12}
            maxHeight={260}
            zeroBaseline
          />
          <table className="sr-only">
            <caption>Gastos por mês, no crédito e no débito</caption>
            <thead>
              <tr>
                <th scope="col">Mês</th>
                <th scope="col">Crédito</th>
                <th scope="col">Débito</th>
                <th scope="col">Total</th>
              </tr>
            </thead>
            <tbody>
              {data.map((m, i) => (
                <tr key={m.month_key}>
                  <th scope="row">{m.month_label}</th>
                  <td><MoneyText value={credit[i]} /></td>
                  <td><MoneyText value={debit[i]} /></td>
                  <td><MoneyText value={credit[i] + debit[i]} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </Card>
  )
}
