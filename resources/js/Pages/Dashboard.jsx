import { useCallback, useState } from 'react'
import axios from 'axios'
import { Head } from '@inertiajs/react'
import { toast } from 'react-toastify'
import { Plus } from 'lucide-react'
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout'
import { Button, PageHeader, Select } from '@/Components/ui'
import DashboardKpis from '@/Components/system/dashboard/DashboardKpis'
import SpendingChart from '@/Components/system/dashboard/SpendingChart'
import RecentActivity from '@/Components/system/dashboard/RecentActivity'
import MonthlyForecastCard from '@/Components/system/dashboard/MonthlyForecastCard'
import QuickActions from '@/Components/system/dashboard/QuickActions'
import TopSpendingCategories from '@/Components/system/dashboard/TopSpendingCategories'
import BudgetProgress from '@/Components/system/dashboard/BudgetProgress'
import UpcomingBills from '@/Components/system/dashboard/UpcomingBills'
import FinancialHealthScore from '@/Components/system/dashboard/FinancialHealthScore'
import SpendingTrends from '@/Components/system/dashboard/SpendingTrends'
import FaturaDetailModal from '@/Components/system/fatura/FaturaDetailModal'
import BillForm from '@/Components/system/BillForm'
import BudgetForm from '@/Components/system/BudgetForm'
import BillPaymentForm from '@/Components/system/BillPaymentForm'
import { useNewTransaction } from '@/Components/system/transactions/NewTransactionProvider'
import useDashboardData from '@/Hooks/useDashboardData'
import { toDetailItem } from '@/Lib/dashboard'

// Fica dentro do AuthenticatedLayout, onde está o NewTransactionProvider.
function NewTransactionButton() {
  const { openNewTransaction } = useNewTransaction()
  return (
    <Button icon={Plus} onClick={openNewTransaction} className="w-full sm:w-auto">
      Nova despesa
    </Button>
  )
}

export default function Dashboard({ bankAccounts = [], categories = [] }) {
  const dashboard = useDashboardData()
  const { loading, stats, insights, transactions, reload } = dashboard

  const [detailItem, setDetailItem] = useState(null)
  const [payingBill, setPayingBill] = useState(null)
  const [billForm, setBillForm] = useState({ open: false, bill: null })
  const [budgetForm, setBudgetForm] = useState({ open: false, budget: null })
  const [loadingBudget, setLoadingBudget] = useState(false)

  const done = useCallback(
    (close) => () => {
      close()
      reload()
    },
    [reload],
  )

  const toggleBill = async (bill) => {
    try {
      await axios.patch(route('bills.toggle', bill.id))
      toast.success('Status da conta alterado.')
      reload()
    } catch {
      toast.error('Não foi possível alterar o status da conta.')
    }
  }

  const openBudgetForm = async () => {
    setLoadingBudget(true)
    let budget = null
    try {
      budget = (await axios.get(route('budgets.current'))).data
    } catch (error) {
      if (error.response?.status !== 404) toast.error('Não foi possível carregar o orçamento atual.')
    } finally {
      setLoadingBudget(false)
      setBudgetForm({ open: true, budget })
    }
  }

  const monthLabel = stats?.current_month_label

  return (
    <AuthenticatedLayout>
      <Head title="Dashboard" />

      <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-4 pb-6 xl:gap-5">
        <PageHeader
          title="Visão geral"
          subtitle={monthLabel ? `Como está ${monthLabel}: gastos, contas e previsão.` : 'Gastos, contas e previsão do mês.'}
          className="pt-1"
          actions={
            <>
              <div className="flex w-full items-center gap-2 sm:w-auto">
                <label htmlFor="dashboard-cartao" className="shrink-0 text-sm font-medium text-content-secondary">
                  Cartão
                </label>
                <div className="min-w-0 flex-1 sm:w-60 sm:flex-none">
                  <Select id="dashboard-cartao" value={dashboard.cardId} onChange={(e) => dashboard.changeCard(e.target.value)}>
                    <option value="">Todos os cartões</option>
                    {bankAccounts.map((account) => (
                      <option key={account.id} value={account.id}>
                        {account.name}
                        {account.due_day ? ` (vence dia ${account.due_day})` : ''}
                      </option>
                    ))}
                  </Select>
                </div>
              </div>
              <NewTransactionButton />
            </>
          }
        />

        {/* Atalhos logo abaixo do título: o primeiro bloco que se vê. */}
        <QuickActions categories={categories} onChanged={reload} className="-mt-1" />

        <DashboardKpis stats={stats} loading={loading} />

        {/*
          Duas colunas independentes no xl, cada card na altura do próprio
          conteúdo (antes as linhas da grade esticavam cards meio vazios):
          - principal (8): gráfico, atividade, orçamentos e saúde;
          - lateral (4): Maiores gastos ao lado do gráfico que escolhe o mês,
            depois previsão, próximas contas e tendências.
          Abaixo do xl as colunas viram `contents` e a ordem (order-*) segue a
          prioridade: o gráfico e o que ainda sai do bolso vêm primeiro. No lg,
          em duas colunas, os pares ficam lado a lado e os cards largos ocupam
          a linha.
        */}
        <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-12 xl:items-start xl:gap-5">
          <div className="contents xl:col-span-8 xl:flex xl:min-w-0 xl:flex-col xl:gap-5">
            <SpendingChart
              data={stats?.monthly_summary ?? []}
              loading={loading}
              selectedMonth={dashboard.selectedMonth}
              onMonthClick={dashboard.toggleMonth}
              className="order-1 min-w-0 lg:col-span-2 xl:order-none"
            />
            <RecentActivity
              transactions={transactions}
              loading={loading}
              onOpen={(tx) => setDetailItem(toDetailItem(tx))}
              className="order-6 min-w-0 lg:col-span-2 xl:order-none"
            />
            <BudgetProgress
              progress={insights?.budget_progress}
              loading={loading || loadingBudget}
              onConfigure={openBudgetForm}
              className="order-5 min-w-0 xl:order-none"
            />
            <FinancialHealthScore
              health={insights?.financial_health}
              loading={loading}
              className="order-8 min-w-0 lg:col-span-2 xl:order-none"
            />
          </div>

          <div className="contents xl:col-span-4 xl:flex xl:min-w-0 xl:flex-col xl:gap-5">
            <TopSpendingCategories
              stats={stats}
              monthData={dashboard.monthData}
              months={stats?.monthly_summary ?? []}
              selectedMonth={dashboard.selectedMonth}
              onSelectMonth={dashboard.selectMonth}
              loading={loading}
              monthLoading={dashboard.monthLoading}
              className="order-2 min-w-0 xl:order-none"
            />
            <MonthlyForecastCard stats={stats} loading={loading} className="order-3 min-w-0 xl:order-none" />
            <UpcomingBills
              bills={insights?.upcoming_bills ?? []}
              loading={loading}
              onPay={setPayingBill}
              onEdit={(bill) => setBillForm({ open: true, bill })}
              onAdd={() => setBillForm({ open: true, bill: null })}
              onToggle={toggleBill}
              className="order-4 min-w-0 xl:order-none"
            />
            <SpendingTrends trends={insights?.spending_trends} loading={loading} className="order-7 min-w-0 lg:col-span-2 xl:order-none" />
          </div>
        </div>
      </div>

      <FaturaDetailModal
        isOpen={!!detailItem}
        onClose={() => setDetailItem(null)}
        item={detailItem}
        bankAccounts={bankAccounts}
        categories={categories}
        onUpdated={done(() => setDetailItem(null))}
      />
      <BillForm
        isOpen={billForm.open}
        onClose={() => setBillForm({ open: false, bill: null })}
        onSuccess={done(() => setBillForm({ open: false, bill: null }))}
        categories={categories}
        bill={billForm.bill}
      />
      <BillPaymentForm isOpen={!!payingBill} onClose={() => setPayingBill(null)} onSuccess={done(() => setPayingBill(null))} bill={payingBill} />
      <BudgetForm
        isOpen={budgetForm.open}
        onClose={() => setBudgetForm({ open: false, budget: null })}
        onSuccess={done(() => setBudgetForm({ open: false, budget: null }))}
        categories={categories}
        budget={budgetForm.budget}
      />
    </AuthenticatedLayout>
  )
}
