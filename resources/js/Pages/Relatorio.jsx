import { useState } from 'react'
import { Head } from '@inertiajs/react'
import { FileSearch, TriangleAlert } from 'lucide-react'
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout'
import FadeInContainer, { FadeInItem } from '@/Components/common/FadeInContainer'
import FaturaDetailModal from '@/Components/system/fatura/FaturaDetailModal'
import ReportExportButtons from '@/Components/system/reports/ReportExportButtons'
import ReportFilters from '@/Components/system/reports/ReportFilters'
import ReportTotals from '@/Components/system/reports/ReportTotals'
import ReportsGroupBreakdown from '@/Components/system/reports/ReportsGroupBreakdown'
import ReportsIncomeEntries from '@/Components/system/reports/ReportsIncomeEntries'
import ReportsMonthComparison from '@/Components/system/reports/ReportsMonthComparison'
import ReportsMonthlySummary from '@/Components/system/reports/ReportsMonthlySummary'
import ReportsPeriodModal from '@/Components/system/reports/ReportsPeriodModal'
import ReportsSpendingTrendChart from '@/Components/system/reports/ReportsSpendingTrendChart'
import ReportsTopTransactions from '@/Components/system/reports/ReportsTopTransactions'
import { Button, EmptyState, PageHeader, Skeleton } from '@/Components/ui'
import useReport from '@/Hooks/useReport'

export default function Relatorio({ bankAccounts = [], categories = [] }) {
  const { filters, setFilter, reset, activeCount, params, report, loading, failed, refresh, period, openPeriod, closePeriod } = useReport()
  const [selected, setSelected] = useState(null)
  const empty = report && report.totals.count === 0

  const handleUpdated = () => {
    setSelected(null)
    closePeriod()
    refresh()
  }

  return (
    <AuthenticatedLayout>
      <Head title="Relatórios" />

      <FadeInContainer className="mx-auto w-full max-w-[1500px] space-y-5">
        <FadeInItem type="fast">
          <PageHeader title="Relatórios" subtitle="Quanto entrou, quanto saiu e para onde foi." actions={<ReportExportButtons filters={params} />} />
        </FadeInItem>

        <FadeInItem type="fast">
          <ReportFilters filters={filters} onChange={setFilter} onClear={reset} activeCount={activeCount} years={report?.years} bankAccounts={bankAccounts} categories={categories} />
        </FadeInItem>

        {failed ? (
          <div role="alert" className="surface-card">
            <EmptyState icon={TriangleAlert} title="Não foi possível carregar o relatório" text="Confira sua conexão e tente outra vez." action={<Button onClick={refresh}>Tentar de novo</Button>} />
          </div>
        ) : (
          <div aria-busy={loading} className={`space-y-5 transition-opacity ${loading && report ? 'opacity-60' : ''}`}>
            {!empty && <ReportTotals totals={report?.totals} loading={loading} />}

            {!report && (
              <div className="grid gap-5 lg:grid-cols-2">
                <Skeleton shape="block" className="h-80 w-full" />
                <Skeleton shape="block" className="h-80 w-full" />
              </div>
            )}

            {empty && (
              <div className="surface-card">
                <EmptyState
                  icon={FileSearch}
                  title={activeCount > 0 ? 'Nada encontrado com esses filtros' : 'Ainda não há lançamentos'}
                  text={activeCount > 0 ? 'Troque o período ou limpe os filtros.' : 'Registre uma transação para ver o relatório.'}
                  action={activeCount > 0 && <Button variant="secondary" onClick={reset}>Limpar filtros</Button>}
                />
              </div>
            )}

            {report && !empty && (
              <>
                <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[1.6fr_1fr]">
                  <ReportsSpendingTrendChart months={report.months} />
                  <ReportsGroupBreakdown title="Por categoria" items={report.categories} total={report.totals.expenses} />
                </div>
                <ReportsMonthComparison months={report.months} currentMonth={report.current_month} />
                <ReportsMonthlySummary months={report.months} currentMonth={report.current_month} onSelect={openPeriod} />
                <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-2">
                  <ReportsTopTransactions transactions={report.top} onSelect={setSelected} />
                  <div className="space-y-5">
                    <ReportsGroupBreakdown title="Por cartão" items={report.cards} total={report.totals.expenses} />
                    <ReportsIncomeEntries entries={report.one_time_incomes} />
                  </div>
                </div>
              </>
            )}
          </div>
        )}
      </FadeInContainer>

      <ReportsPeriodModal period={period} onClose={closePeriod} onSelect={setSelected} />
      <FaturaDetailModal
        isOpen={Boolean(selected)}
        onClose={() => setSelected(null)}
        item={selected}
        bankAccounts={bankAccounts}
        categories={categories}
        onUpdated={handleUpdated}
      />
    </AuthenticatedLayout>
  )
}
