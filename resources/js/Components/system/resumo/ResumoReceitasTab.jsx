import { useMemo, useState } from 'react'
import { router } from '@inertiajs/react'
import axios from 'axios'
import { Plus, SearchX, Wallet } from 'lucide-react'
import { toast } from 'react-toastify'
import IncomeCard from '@/Components/system/income/IncomeCard'
import IncomeForm from '@/Components/system/income/IncomeForm'
import ReportsGroupBreakdown from '@/Components/system/reports/ReportsGroupBreakdown'
import { Button, Card, ConfirmDialog, EmptyState, SearchInput, SegmentedControl, Select, StatCard } from '@/Components/ui'
import { INCOME_TYPES, incomeType } from '@/Constants/incomeTypes'
import { errorMessage } from '@/Lib/formErrors'

const STATUS = [
  { value: 'all', label: 'Todas' },
  { value: 'active', label: 'Ativas' },
  { value: 'inactive', label: 'Inativas' },
]

/** Fontes de renda e entradas avulsas: não mudam com o mês escolhido na página. */
export default function ResumoReceitasTab({ incomes = [], totalMonthly = 0, bankAccounts = [], bankAccountsList = [] }) {
  const [filters, setFilters] = useState({ type: 'all', status: 'all', search: '' })
  // { type: 'form' | 'delete', income }
  const [modal, setModal] = useState(null)
  const [busyId, setBusyId] = useState(null)
  const close = () => setModal(null)
  const set = (key) => (value) => setFilters((current) => ({ ...current, [key]: value }))
  const refresh = () => router.reload({ only: ['incomes', 'totalMonthly'] })

  const monthly = incomes.filter((income) => income.is_recurring !== false && income.is_active)
  const byType = useMemo(() => {
    const groups = new Map()
    for (const income of incomes.filter((item) => item.is_recurring !== false && item.is_active)) {
      const group = groups.get(income.type) ?? { name: incomeType(income.type).label, total: 0, count: 0 }
      group.total += Number(income.amount || 0)
      group.count += 1
      groups.set(income.type, group)
    }
    return [...groups.values()].sort((a, b) => b.total - a.total)
  }, [incomes])

  const visible = useMemo(() => {
    const term = filters.search.trim().toLowerCase()
    return incomes.filter(
      (income) =>
        (filters.type === 'all' || income.type === filters.type) &&
        (filters.status === 'all' || income.is_active === (filters.status === 'active')) &&
        (!term || [income.title, income.description, income.bank_name, income.bank_account_name].some((text) => text?.toLowerCase().includes(term))),
    )
  }, [incomes, filters])

  const run = async (income, request, success, failure) => {
    setBusyId(income.id)
    try {
      const { data } = await request()
      toast.success(success(data))
      refresh()
      return true
    } catch (error) {
      toast.error(errorMessage(error, failure))
      return false
    } finally {
      setBusyId(null)
    }
  }

  const toggle = (income) =>
    run(income, () => axios.post(route('incomes.toggle', income.id)), (data) => (data.is_active ? 'Renda ativada.' : 'Renda desativada.'), 'Não foi possível mudar a renda.')
  const toggleAutoDeposit = (income) =>
    run(
      income,
      () => axios.post(route('incomes.toggle-auto-deposit', income.id)),
      (data) => (data.auto_deposit ? 'Depósito automático ligado.' : 'Depósito automático desligado.'),
      'Não foi possível mudar o depósito automático.',
    )
  const remove = async () => {
    if (await run(modal.income, () => axios.delete(route('incomes.destroy', modal.income.id)), () => 'Renda excluída.', 'Não foi possível excluir a renda.')) close()
  }

  const newIncome = <Button icon={Plus} onClick={() => setModal({ type: 'form', income: null })}>Nova renda</Button>

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-3">
        <StatCard highlight label="Renda mensal" icon={Wallet} money value={totalMonthly} caption={`${monthly.length} ${monthly.length === 1 ? 'fonte ativa' : 'fontes ativas'}`} />
        {byType.length > 0 && (
          <div className="lg:col-span-2">
            <ReportsGroupBreakdown title="De onde vem" items={byType} total={totalMonthly} unit={['fonte', 'fontes']} />
          </div>
        )}
      </div>

      <Card title="Fontes de renda e entradas" actions={incomes.length > 0 && newIncome}>
        {incomes.length === 0 ? (
          <EmptyState icon={Wallet} title="Nenhuma renda cadastrada" text="Cadastre salário, freelances ou aluguel para ver quanto sobra no mês." action={newIncome} />
        ) : (
          <>
            <div className="flex flex-col gap-3 md:flex-row md:items-center">
              <SegmentedControl label="Situação" options={STATUS} value={filters.status} onChange={set('status')} />
              <div className="md:w-48">
                <Select aria-label="Tipo de renda" value={filters.type} onChange={(event) => set('type')(event.target.value)}>
                  <option value="all">Todos os tipos</option>
                  {INCOME_TYPES.filter((type) => incomes.some((income) => income.type === type.value)).map((type) => <option key={type.value} value={type.value}>{type.label}</option>)}
                </Select>
              </div>
              <div className="md:ml-auto md:w-64">
                <SearchInput aria-label="Buscar renda" placeholder="Buscar renda" maxLength={255} value={filters.search} onChange={(event) => set('search')(event.target.value)} />
              </div>
            </div>
            {visible.length > 0 ? (
              <ul className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
                {visible.map((income) => (
                  <IncomeCard
                    key={income.id}
                    income={income}
                    busy={busyId === income.id}
                    onEdit={(item) => setModal({ type: 'form', income: item })}
                    onDelete={(item) => setModal({ type: 'delete', income: item })}
                    onToggle={toggle}
                    onToggleAutoDeposit={toggleAutoDeposit}
                  />
                ))}
              </ul>
            ) : (
              <EmptyState
                icon={SearchX}
                title="Nenhuma renda encontrada"
                text="Troque a busca ou os filtros."
                action={<Button variant="secondary" onClick={() => setFilters({ type: 'all', status: 'all', search: '' })}>Limpar filtros</Button>}
              />
            )}
          </>
        )}
      </Card>

      <IncomeForm isOpen={modal?.type === 'form'} income={modal?.type === 'form' ? modal.income : null} bankAccounts={bankAccounts} bankAccountsList={bankAccountsList} onClose={close} onSuccess={refresh} />
      <ConfirmDialog
        open={modal?.type === 'delete'}
        onClose={close}
        onConfirm={remove}
        loading={busyId !== null}
        title="Excluir renda"
        description={`“${modal?.type === 'delete' ? modal.income.title : ''}” deixa de contar nos resumos. O saldo das contas não muda.`}
      />
    </div>
  )
}
