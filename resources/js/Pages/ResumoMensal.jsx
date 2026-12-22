import { useState } from 'react'
import { Head } from '@inertiajs/react'
import { Calculator, CalendarDays, ChevronLeft, ChevronRight, CloudOff, CreditCard, Landmark, LayoutDashboard, Receipt, Target, Wallet } from 'lucide-react'
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout'
import FadeInContainer, { FadeInItem } from '@/Components/common/FadeInContainer'
import CalendarSummaryPanel from '@/Components/system/resumo/CalendarSummaryPanel'
import ResumoCalendar from '@/Components/system/resumo/ResumoCalendar'
import ResumoCategoryAverages from '@/Components/system/resumo/ResumoCategoryAverages'
import ResumoExpensesByAccount from '@/Components/system/resumo/ResumoExpensesByAccount'
import ResumoExpensesByCategory from '@/Components/system/resumo/ResumoExpensesByCategory'
import ResumoIncomeSection from '@/Components/system/resumo/ResumoIncomeSection'
import ResumoMetasTab from '@/Components/system/resumo/ResumoMetasTab'
import ResumoPrevisaoTab from '@/Components/system/resumo/ResumoPrevisaoTab'
import ResumoReceitasTab from '@/Components/system/resumo/ResumoReceitasTab'
import ResumoSummaryCards from '@/Components/system/resumo/ResumoSummaryCards'
import { Button, EmptyState, PageHeader, Skeleton, TabPanel, Tabs } from '@/Components/ui'
import { useMonthData } from '@/Hooks/useMonthData'
import { currentMonthKey, monthLabel, shiftMonth } from '@/Lib/months'

const TABS = [
  { value: 'geral', label: 'Visão geral', icon: LayoutDashboard },
  { value: 'despesas', label: 'Despesas', icon: Receipt },
  { value: 'calendario', label: 'Calendário', icon: CalendarDays },
  { value: 'previsao', label: 'Previsão', icon: Calculator },
  { value: 'receitas', label: 'Receitas', icon: Wallet },
  { value: 'metas', label: 'Metas', icon: Target },
]
// Abas que não dependem do mês escolhido.
const FIXED_TABS = ['receitas', 'metas']

/** A aba fica na URL (?aba=receitas) para dar para abrir direto nela. */
function initialTab() {
  const tab = new URLSearchParams(window.location.search).get('aba')
  return TABS.some((item) => item.value === tab) ? tab : TABS[0].value
}

function MonthPicker({ value, onChange }) {
  const current = currentMonthKey()
  return (
    <div className="flex items-center gap-2">
      {value !== current && <Button variant="ghost" size="sm" onClick={() => onChange(current)}>Mês atual</Button>}
      <div className="flex items-center rounded-chip border border-line bg-surface-raised">
        <Button variant="ghost" iconOnly icon={ChevronLeft} aria-label="Mês anterior" onClick={() => onChange(shiftMonth(value, -1))} />
        <span aria-live="polite" className="min-w-[9.5rem] text-center text-sm font-medium text-content-primary">{monthLabel(value)}</span>
        <Button variant="ghost" iconOnly icon={ChevronRight} aria-label="Próximo mês" onClick={() => onChange(shiftMonth(value, 1))} />
      </div>
    </div>
  )
}

function Loading() {
  return (
    <div aria-busy="true" className="space-y-4">
      <span className="sr-only">Carregando o mês</span>
      <ResumoSummaryCards loading />
      <div className="grid gap-4 lg:grid-cols-2">
        <Skeleton shape="block" className="h-64" />
        <Skeleton shape="block" className="h-64" />
      </div>
    </div>
  )
}

export default function ResumoMensal({ bankAccounts = [], bankAccountsList = [], incomes = [], totalMonthly = 0, savingsGoals = [], savingsSummary = {} }) {
  const [monthKey, setMonthKey] = useState(() => currentMonthKey())
  const [tab, setTab] = useState(initialTab)
  const fixed = FIXED_TABS.includes(tab)
  const month = useMonthData('resumo-mensal.data', monthKey, !fixed && tab !== 'previsao')
  const forecast = useMonthData('resumo-mensal.previsao', monthKey, tab === 'previsao')
  const source = tab === 'previsao' ? forecast : month
  const { data } = source

  const changeTab = (value) => {
    setTab(value)
    const url = new URL(window.location.href)
    url.searchParams.set('aba', value)
    window.history.replaceState(window.history.state, '', url)
  }

  const content = () => {
    if (tab === 'receitas') return <ResumoReceitasTab incomes={incomes} totalMonthly={totalMonthly} bankAccounts={bankAccounts} bankAccountsList={bankAccountsList} />
    if (tab === 'metas') return <ResumoMetasTab goals={savingsGoals} summary={savingsSummary} />
    if (source.error) {
      return (
        <section className="surface-card">
          <EmptyState icon={CloudOff} title={`Não deu para carregar ${monthLabel(monthKey).toLowerCase()}`} text={source.error} action={<Button onClick={source.refetch}>Tentar de novo</Button>} />
        </section>
      )
    }
    if (!data) return <Loading />
    if (tab === 'previsao') return <ResumoPrevisaoTab data={data} />
    if (tab === 'calendario') {
      return (
        <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-3">
          <div className="lg:col-span-2"><ResumoCalendar key={monthKey} days={data.calendar} /></div>
          <CalendarSummaryPanel days={data.calendar} />
        </div>
      )
    }
    if (tab === 'despesas') {
      return (
        <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2">
          <ResumoExpensesByAccount title="Despesas por cartão" items={data.expenses_by_card} nameKey="card_name" icon={CreditCard} emptyText="Nenhuma despesa no crédito neste mês." />
          <ResumoExpensesByAccount title="Despesas no débito, por banco" items={data.expenses_by_bank} nameKey="bank_name" icon={Landmark} emptyText="Nenhuma despesa no débito neste mês." />
          <div className="lg:col-span-2"><ResumoCategoryAverages averages={data.category_averages} /></div>
        </div>
      )
    }
    return (
      <div className="space-y-4">
        <ResumoSummaryCards summary={data.summary} />
        <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2">
          <ResumoExpensesByCategory expenses={data.expenses_by_category} />
          <ResumoIncomeSection incomes={data.incomes} />
        </div>
      </div>
    )
  }

  return (
    <AuthenticatedLayout>
      <Head title="Resumo mensal" />

      <FadeInContainer className="mx-auto w-full max-w-[1500px] space-y-5">
        <FadeInItem type="fast">
          <PageHeader title="Resumo mensal" subtitle="O que entrou, o que saiu e o que ainda vem no mês." actions={!fixed && <MonthPicker value={monthKey} onChange={setMonthKey} />} />
        </FadeInItem>
        <FadeInItem type="subtle" className="space-y-5">
          <Tabs idPrefix="resumo" label="Partes do resumo" tabs={TABS} value={tab} onChange={changeTab} />
          <TabPanel idPrefix="resumo" value={tab}>{content()}</TabPanel>
        </FadeInItem>
      </FadeInContainer>
    </AuthenticatedLayout>
  )
}
