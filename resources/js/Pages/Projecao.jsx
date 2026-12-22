import { useMemo, useState } from 'react'
import { Head } from '@inertiajs/react'
import { CalendarClock, ChartNoAxesColumn, CloudOff, CreditCard, FlaskConical, Trash2, X } from 'lucide-react'
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout'
import FadeInContainer, { FadeInItem } from '@/Components/common/FadeInContainer'
import ProjectionMonthRow, { PARTS } from '@/Components/system/projecao/ProjectionMonthRow'
import SimulationForm from '@/Components/system/projecao/SimulationForm'
import { Button, Card, ConfirmDialog, EmptyState, PageHeader, SegmentedControl, Skeleton, StatCard } from '@/Components/ui'
import { useLocalStorage } from '@/Hooks/useLocalStorage'
import { useProjection } from '@/Hooks/useProjection'
import { formatCurrencyBRL } from '@/Lib/formatters'
import { monthLabel } from '@/Lib/months'
import { applySimulations } from '@/Lib/simulations'

const RANGES = [
  { value: 6, label: '6 meses' },
  { value: 12, label: '12 meses' },
  { value: 24, label: '24 meses' },
]
const NO_SIMULATIONS = []
const plural = (count, one, many) => `${count} ${count === 1 ? one : many}`

function describe(simulation) {
  const value = simulation.recurring
    ? `${formatCurrencyBRL(simulation.amount)} por mês`
    : simulation.installments > 1
      ? `${simulation.installments}x de ${formatCurrencyBRL(simulation.amount / simulation.installments)}`
      : `${formatCurrencyBRL(simulation.amount)} à vista`
  return [value, `desde ${monthLabel(simulation.startMonth).toLowerCase()}`, simulation.card, simulation.category].filter(Boolean).join(' · ')
}

export default function Projecao({ cards = [], categories = [] }) {
  const [range, setRange] = useState(12)
  const [stored, setSimulations] = useLocalStorage('financialite:simulacoes', NO_SIMULATIONS)
  const simulations = Array.isArray(stored) ? stored : NO_SIMULATIONS
  const [confirmClear, setConfirmClear] = useState(false)
  const { data, loading, error, refetch } = useProjection(range)

  const months = useMemo(() => applySimulations(data?.months ?? [], simulations), [data, simulations])
  const max = Math.max(...months.map((month) => month.total), 1)
  const peak = months.reduce((top, month) => (month.total > (top?.total ?? 0) ? month : top), null)
  const committed = months.reduce((sum, month) => sum + month.committed, 0)
  const simulated = months.reduce((sum, month) => sum + month.simulated, 0)
  const summary = data?.summary
  const first = !data

  return (
    <AuthenticatedLayout>
      <Head title="Projeção" />

      <FadeInContainer className="mx-auto w-full max-w-[1500px] space-y-5">
        <FadeInItem type="fast">
          <PageHeader
            title="Projeção"
            subtitle="O que já está comprometido nos próximos meses e quanto uma compra nova pesaria."
            actions={<SegmentedControl label="Período" options={RANGES} value={range} onChange={setRange} />}
          />
        </FadeInItem>

        {!(error && first) && (
          <FadeInItem type="subtle">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard
                highlight
                label={`Comprometido em ${months.length || range} meses`}
                icon={ChartNoAxesColumn}
                money
                value={committed}
                loading={first}
                caption={simulated > 0 ? `mais ${formatCurrencyBRL(simulated)} simulados` : 'cartão, débito do mês e contas'}
              />
              <StatCard label="Mês mais pesado" icon={CalendarClock} money value={peak?.total ?? 0} loading={first} caption={peak ? monthLabel(peak.month) : undefined} />
              <StatCard
                label="Falta pagar no cartão"
                icon={CreditCard}
                money
                value={summary?.installments.remaining ?? 0}
                loading={first}
                caption={summary && plural(summary.installments.count, 'compra em aberto', 'compras em aberto')}
              />
              <StatCard
                label="Fixo todo mês"
                icon={CalendarClock}
                money
                value={(summary?.recurring.monthly ?? 0) + (summary?.bills.monthly ?? 0)}
                loading={first}
                caption={summary && `${plural(summary.recurring.count, 'recorrente', 'recorrentes')} e ${plural(summary.bills.count, 'conta', 'contas')}`}
              />
            </div>
          </FadeInItem>
        )}

        <FadeInItem type="subtle">
          <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-[360px_minmax(0,1fr)]">
            <div className="space-y-4">
              <Card title="Simular uma compra" subtitle="Fica só neste navegador. Nada é lançado.">
                <SimulationForm cards={cards} categories={categories} onAdd={(simulation) => setSimulations([...simulations, simulation])} />
              </Card>
              {simulations.length > 0 && (
                <Card title="Simulações" actions={<Button variant="ghost" size="sm" icon={Trash2} onClick={() => setConfirmClear(true)}>Limpar</Button>}>
                  <ul className="divide-y divide-line">
                    {simulations.map((simulation) => (
                      <li key={simulation.id} className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0">
                        <span className="icon-chip"><FlaskConical aria-hidden="true" /></span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium text-content-primary">{simulation.title}</p>
                          <p className="text-xs text-content-muted">{describe(simulation)}</p>
                        </div>
                        <Button variant="ghost" size="sm" iconOnly icon={X} aria-label={`Remover a simulação ${simulation.title}`} title="Remover" onClick={() => setSimulations(simulations.filter((item) => item.id !== simulation.id))} />
                      </li>
                    ))}
                  </ul>
                </Card>
              )}
            </div>

            <Card title="Mês a mês">
              {error ? (
                <EmptyState icon={CloudOff} title="Não deu para carregar a projeção" text={error} action={<Button onClick={refetch}>Tentar de novo</Button>} />
              ) : first ? (
                <div aria-busy="true" className="space-y-5">
                  <span className="sr-only">Carregando a projeção</span>
                  {Array.from({ length: 6 }, (_, index) => <Skeleton key={index} shape="block" className="h-10" />)}
                </div>
              ) : months.every((month) => month.items.length === 0 && month.total === 0) ? (
                <EmptyState icon={ChartNoAxesColumn} title="Nada comprometido por enquanto" text="Compras parceladas, recorrentes e contas a pagar aparecem aqui. Você também pode simular uma compra." />
              ) : (
                <div aria-busy={loading || undefined}>
                  <ul className="mb-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-content-secondary">
                    {PARTS.filter((part) => part.key !== 'simulated' || simulated > 0).map((part) => (
                      <li key={part.key} className="flex items-center gap-1.5">
                        <span aria-hidden="true" className={`h-2.5 w-2.5 rounded-sm ${part.className}`} />
                        {part.label}
                      </li>
                    ))}
                  </ul>
                  <ol className="divide-y divide-line">
                    {months.map((month) => <ProjectionMonthRow key={month.month} month={month} max={max} />)}
                  </ol>
                </div>
              )}
            </Card>
          </div>
        </FadeInItem>
      </FadeInContainer>

      <ConfirmDialog
        open={confirmClear}
        onClose={() => setConfirmClear(false)}
        onConfirm={() => {
          setSimulations([])
          setConfirmClear(false)
        }}
        title="Limpar simulações"
        description={`${simulations.length === 1 ? 'A simulação será apagada' : `As ${simulations.length} simulações serão apagadas`} deste navegador. Seus lançamentos não mudam.`}
        confirmLabel="Limpar"
      />
    </AuthenticatedLayout>
  )
}
