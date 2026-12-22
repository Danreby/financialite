import { useMemo, useState } from 'react'
import { Head } from '@inertiajs/react'
import { FileSearch, TriangleAlert } from 'lucide-react'
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout'
import FadeInContainer, { FadeInItem } from '@/Components/common/FadeInContainer'
import ExtratoDayGroup from '@/Components/system/extrato/ExtratoDayGroup'
import ExtratoFilters from '@/Components/system/extrato/ExtratoFilters'
import ExtratoQuickPeriod from '@/Components/system/extrato/ExtratoQuickPeriod'
import ExtratoSummary from '@/Components/system/extrato/ExtratoSummary'
import FaturaDetailModal from '@/Components/system/fatura/FaturaDetailModal'
import ReportsGroupBreakdown from '@/Components/system/reports/ReportsGroupBreakdown'
import { Button, Card, EmptyState, PageHeader, Skeleton } from '@/Components/ui'
import { useExtratoData } from '@/Hooks/useExtratoData'
import { groupByCategory } from '@/Lib/statement'

export default function Extrato({ bankAccounts = [], categories = [] }) {
  const { days, incomes, summary, loading, error, filters, isDefault, count, updateFilters, resetFilters, refetch } = useExtratoData()
  const [selected, setSelected] = useState(null)
  const groups = useMemo(() => groupByCategory(days), [days])
  const spent = groups.reduce((sum, group) => sum + group.total, 0)

  return (
    <AuthenticatedLayout>
      <Head title="Extrato" />

      <FadeInContainer className="mx-auto w-full max-w-[1500px] space-y-5">
        <FadeInItem type="fast">
          <PageHeader title="Extrato" subtitle="Tudo o que você gastou no período, dia a dia." />
        </FadeInItem>

        <FadeInItem type="fast">
          <section aria-label="Filtros do extrato" className="surface-card space-y-4 p-4 sm:p-5">
            <ExtratoQuickPeriod startDate={filters.startDate} endDate={filters.endDate} onSelect={updateFilters} />
            <ExtratoFilters filters={filters} onChange={updateFilters} onClear={resetFilters} canClear={!isDefault} bankAccounts={bankAccounts} categories={categories} />
          </section>
        </FadeInItem>

        {error ? (
          <div role="alert" className="surface-card">
            <EmptyState icon={TriangleAlert} title="Não foi possível carregar o extrato" text={error} action={<Button onClick={refetch}>Tentar de novo</Button>} />
          </div>
        ) : (
          <div aria-busy={loading} className={`space-y-5 transition-opacity ${loading && summary ? 'opacity-60' : ''}`}>
            <ExtratoSummary summary={summary} incomes={incomes} startDate={filters.startDate} endDate={filters.endDate} loading={loading} />

            {!summary && <Skeleton shape="block" className="h-96 w-full" />}

            {summary && (
              <div className={`grid grid-cols-1 items-start gap-5 ${count > 0 ? 'lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]' : ''}`}>
                <Card title="Lançamentos" subtitle={count > 0 ? `${count} no período` : undefined}>
                  {count > 0 ? (
                    <div className="space-y-4">
                      {days.map((day) => <ExtratoDayGroup key={day.date} group={day} onSelectTransaction={setSelected} />)}
                    </div>
                  ) : (
                    <EmptyState
                      icon={FileSearch}
                      title="Nenhum lançamento no período"
                      text={isDefault ? 'O que você registrar neste mês aparece aqui.' : 'Troque as datas ou limpe os filtros.'}
                      action={!isDefault && <Button variant="secondary" onClick={resetFilters}>Limpar filtros</Button>}
                    />
                  )}
                </Card>
                {count > 0 && <ReportsGroupBreakdown title="Por categoria" items={groups} total={spent} />}
              </div>
            )}
          </div>
        )}
      </FadeInContainer>

      <FaturaDetailModal
        isOpen={Boolean(selected)}
        onClose={() => setSelected(null)}
        item={selected}
        bankAccounts={bankAccounts}
        categories={categories}
        onUpdated={() => { setSelected(null); refetch() }}
      />
    </AuthenticatedLayout>
  )
}
