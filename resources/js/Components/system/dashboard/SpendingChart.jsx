import { useCallback, useMemo, useState } from 'react'
import { LineChart as LineChartIcon } from 'lucide-react'
import { Card, EmptyState, LineChart, MoneyText, SegmentedControl, Skeleton } from '@/Components/ui'
import { creditOf, debitOf } from '@/Lib/dashboard'

const MODES = [
  { value: 'both', label: 'Ambos' },
  { value: 'credit', label: 'Crédito' },
  { value: 'debit', label: 'Débito' },
]

const NAMES = { both: 'Total', credit: 'Crédito', debit: 'Débito' }

const shortMonth = (label = '') => label.split(' ')[0]

/**
 * "Gastos mensais": uma linha na cor da paleta (LineChart do kit). Ambos mostra
 * o total (crédito + débito) e abre as duas partes na dica; Crédito e Débito
 * mostram só a série escolhida. Clicar num mês (ou Enter) escolhe o mês de
 * "Maiores gastos"; clicar de novo volta ao mês vigente.
 */
export default function SpendingChart({ data = [], loading = false, selectedMonth, onMonthClick, className = '' }) {
  const [mode, setMode] = useState('both')

  const labels = useMemo(() => data.map((m) => shortMonth(m.month_label)), [data])
  const fullLabels = useMemo(() => data.map((m) => m.month_label), [data])
  const credit = useMemo(() => data.map(creditOf), [data])
  const debit = useMemo(() => data.map(debitOf), [data])
  const values = useMemo(
    () => (mode === 'credit' ? credit : mode === 'debit' ? debit : credit.map((c, i) => c + debit[i])),
    [mode, credit, debit],
  )
  const selectedIndex = selectedMonth ? data.findIndex((m) => m.month_key === selectedMonth) : -1

  const details = useCallback(
    (i) => (mode === 'both' ? [{ label: 'Crédito', value: credit[i] }, { label: 'Débito', value: debit[i] }] : []),
    [mode, credit, debit],
  )
  const select = useCallback((i) => {
    const key = data[i]?.month_key
    if (key) onMonthClick?.(key)
  }, [data, onMonthClick])

  return (
    <Card
      title="Gastos mensais"
      subtitle={data.length ? `Últimos ${data.length} meses` : 'Evolução dos seus gastos'}
      actions={<SegmentedControl size="sm" label="Tipo de gasto no gráfico" options={MODES} value={mode} onChange={setMode} />}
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
            data={values}
            labels={labels}
            tooltipLabels={fullLabels}
            name={NAMES[mode]}
            label={`Gastos mensais, ${NAMES[mode].toLowerCase()}, últimos ${data.length} meses`}
            details={mode === 'both' ? details : undefined}
            selectedIndex={selectedIndex}
            onSelect={onMonthClick ? select : undefined}
            tickCount={12}
            maxHeight={240}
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
