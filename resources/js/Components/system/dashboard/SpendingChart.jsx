import { useCallback, useMemo, useState } from 'react'
import { LineChart as LineChartIcon } from 'lucide-react'
import { Card, EmptyState, LineChart, MoneyText, SegmentedControl, Skeleton } from '@/Components/ui'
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

// Quantos meses o gráfico mostra. A escolha fica salva no navegador. No
// celular aparece só o número, para não apertar o título; o leitor de tela
// ouve "6 meses" sempre.
const RANGES = [6, 12].map((value) => ({
  value,
  label: (
    <>
      {`${value} `}
      <span className="sr-only sm:not-sr-only sm:ms-1">meses</span>
    </>
  ),
}))
const RANGE_KEY = 'dashboard.spendingRange'

function readRange() {
  try {
    return Number(window.localStorage.getItem(RANGE_KEY)) === 12 ? 12 : 6
  } catch {
    return 6
  }
}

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
 * "Maiores gastos"; clicar de novo volta ao mês vigente. O seletor de período
 * mostra os últimos 6 ou 12 meses (o servidor manda 12).
 */
export default function SpendingChart({ data: allMonths = [], loading = false, selectedMonth, onMonthClick, className = '' }) {
  const [shown, setShown] = useState({ credit: true, debit: true })
  const [range, setRange] = useState(readRange)
  const data = useMemo(() => allMonths.slice(-range), [allMonths, range])
  const changeRange = useCallback((value) => {
    setRange(value)
    try {
      window.localStorage.setItem(RANGE_KEY, String(value))
    } catch {
      /* navegador sem localStorage: vale só nesta visita */
    }
  }, [])

  const labels = useMemo(() => data.map((m) => shortMonth(m.month_label)), [data])
  const fullLabels = useMemo(() => data.map((m) => m.month_label), [data])
  const credit = useMemo(() => data.map(creditOf), [data])
  const debit = useMemo(() => data.map(debitOf), [data])
  const series = useMemo(
    () => SERIES.map((s) => ({ ...s, data: s.key === 'credit' ? credit : debit, hidden: !shown[s.key] })),
    [credit, debit, shown],
  )
  const selectedIndex = selectedMonth ? data.findIndex((m) => m.month_key === selectedMonth) : -1
  // Mês escolhido em Maiores gastos que ficou de fora ao voltar para 6 meses.
  const selectedOutside = selectedMonth && selectedIndex < 0 ? allMonths.find((m) => m.month_key === selectedMonth) : null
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
      actions={
        allMonths.length > 6 && !loading ? (
          <SegmentedControl size="sm" label="Período do gráfico" options={RANGES} value={range} onChange={changeRange} />
        ) : null
      }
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
          <div className="mb-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
            <SeriesLegend shown={shown} onToggle={toggle} />
            <p className="text-xs text-content-muted">
              {selectedIndex >= 0
                ? `${data[selectedIndex].month_label} em Maiores gastos. Clique de novo para voltar ao mês atual.`
                : selectedOutside
                  ? `${selectedOutside.month_label} em Maiores gastos, fora deste período.`
                  : 'Clique num mês para ver os maiores gastos dele.'}
            </p>
          </div>
          <LineChart
            series={series}
            labels={labels}
            tooltipLabels={fullLabels}
            label={`Gastos mensais, ${visibleNames}, últimos ${data.length} meses`}
            showTotal
            selectedIndex={selectedIndex}
            onSelect={onMonthClick ? select : undefined}
            tickCount={12}
            maxHeight={300}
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
