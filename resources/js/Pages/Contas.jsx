import { useState } from 'react'
import { Head } from '@inertiajs/react'
import { CalendarClock, CircleAlert, CircleCheck, Plus, ReceiptText, SearchX, Wallet } from 'lucide-react'
import { toast } from 'react-toastify'
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout'
import FadeInContainer, { FadeInItem } from '@/Components/common/FadeInContainer'
import BillForm from '@/Components/system/BillForm'
import BillPaymentForm from '@/Components/system/BillPaymentForm'
import BillCard from '@/Components/system/contas/BillCard'
import BillHistoryModal from '@/Components/system/contas/BillHistoryModal'
import ReportsGroupBreakdown from '@/Components/system/reports/ReportsGroupBreakdown'
import { Button, ConfirmDialog, EmptyState, PageHeader, SearchInput, StatCard } from '@/Components/ui'
import useBills from '@/Hooks/useBills'
import { formatCurrencyBRL } from '@/Lib/formatters'

export default function Contas({ bills: initialBills = [], categories = [] }) {
  const { bills, stats, visible, groups, filter, setFilter, search, setSearch, busyId, reload, toggle, remove, toPay } = useBills(initialBills)
  // Um modal por vez: { type: 'form' | 'pay' | 'delete' | 'history', bill }
  const [modal, setModal] = useState(null)
  const close = () => setModal(null)
  const open = (type) => (bill) => setModal({ type, bill })
  const billFor = (type) => (modal?.type === type ? modal.bill : null)

  const tabs = [
    { key: 'all', label: 'Todas', count: bills.length },
    { key: 'active', label: 'Ativas', count: stats.active },
    { key: 'overdue', label: 'Vencidas', count: stats.overdue },
    { key: 'inactive', label: 'Inativas', count: stats.inactive },
  ]

  const refreshHistory = async () => {
    const id = modal?.bill?.id
    const fresh = await reload()
    const bill = fresh?.find((item) => item.id === id)
    if (bill) setModal((current) => (current?.type === 'history' ? { type: 'history', bill } : current))
  }

  const newBill = <Button icon={Plus} onClick={() => setModal({ type: 'form', bill: null })}>Nova conta</Button>

  return (
    <AuthenticatedLayout>
      <Head title="Contas a pagar" />

      <FadeInContainer className="mx-auto w-full max-w-[1500px] space-y-5">
        <FadeInItem type="fast">
          <PageHeader title="Contas a pagar" subtitle="Aluguel, luz, assinaturas e o que mais vence todo mês." actions={newBill} />
        </FadeInItem>

        {bills.length === 0 ? (
          <FadeInItem type="subtle" className="surface-card">
            <EmptyState icon={ReceiptText} title="Nenhuma conta cadastrada" text="Cadastre a primeira para ver o que vence e quanto custa por mês." action={newBill} />
          </FadeInItem>
        ) : (
          <>
            <FadeInItem type="subtle" className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard highlight icon={Wallet} label="Custo mensal" value={stats.monthly} money caption={`${formatCurrencyBRL(stats.yearly)} por ano`} />
              <StatCard icon={CircleAlert} label="Vencidas" value={<span className={stats.overdue > 0 ? 'text-danger-strong' : undefined}>{stats.overdue}</span>} caption={stats.overdue > 0 ? 'Pague ou ajuste a data' : 'Tudo em dia'} />
              <StatCard icon={CalendarClock} label="Vencem em 7 dias" value={stats.upcoming} />
              <StatCard icon={CircleCheck} label="Pago este ano" value={stats.paidThisYear} money />
            </FadeInItem>

            <div className={`grid grid-cols-1 items-start gap-5 ${stats.categories.length > 0 ? 'xl:grid-cols-[3fr_1fr]' : ''}`}>
              <FadeInItem type="subtle">
                <section className="surface-card p-4 sm:p-5">
                  <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                    <div role="group" aria-label="Situação" className="flex flex-wrap gap-1">
                      {tabs.map((tab) => (
                        <button
                          key={tab.key}
                          type="button"
                          aria-pressed={filter === tab.key}
                          onClick={() => setFilter(tab.key)}
                          className={`h-10 rounded-chip px-3 text-sm font-medium transition-colors ${filter === tab.key ? 'bg-theme-accent-soft text-theme-accent' : 'text-content-muted hover:bg-surface-sunken hover:text-content-primary'}`}
                        >
                          {tab.label} <span className="tabular-nums">({tab.count})</span>
                        </button>
                      ))}
                    </div>
                    <div className="lg:w-64">
                      <SearchInput aria-label="Buscar conta" placeholder="Buscar conta" maxLength={255} value={search} onChange={(event) => setSearch(event.target.value)} />
                    </div>
                  </div>

                  {visible.length > 0 ? (
                    <div className="mt-5 space-y-6">
                      {groups.map((group) => (
                        <section key={group.key}>
                          <h3 className={`border-b border-line pb-2 text-sm font-semibold ${group.key === 'overdue' ? 'text-danger-strong' : 'text-content-secondary'}`}>
                            {group.label} <span className="font-normal tabular-nums text-content-muted">({group.bills.length})</span>
                          </h3>
                          <ul className="divide-y divide-line">
                            {group.bills.map((bill) => (
                              <BillCard
                                key={bill.id}
                                bill={bill}
                                busy={busyId === bill.id}
                                onEdit={open('form')}
                                onPay={(item) => setModal({ type: 'pay', bill: toPay(item) })}
                                onHistory={open('history')}
                                onDelete={open('delete')}
                                onToggle={toggle}
                              />
                            ))}
                          </ul>
                        </section>
                      ))}
                    </div>
                  ) : (
                    <EmptyState
                      icon={SearchX}
                      title={filter === 'overdue' && !search ? 'Nenhuma conta vencida' : 'Nenhuma conta encontrada'}
                      text={filter === 'overdue' && !search ? 'Tudo em dia por aqui.' : 'Troque a busca ou a situação.'}
                      action={<Button variant="secondary" onClick={() => { setSearch(''); setFilter('all') }}>Ver todas</Button>}
                    />
                  )}
                </section>
              </FadeInItem>

              {stats.categories.length > 0 && (
                <FadeInItem type="subtle"><ReportsGroupBreakdown title="Custo por categoria" items={stats.categories} total={stats.monthly} unit={['conta', 'contas']} /></FadeInItem>
              )}
            </div>
          </>
        )}
      </FadeInContainer>

      <BillForm isOpen={modal?.type === 'form'} onClose={close} onSuccess={() => { close(); reload() }} categories={categories} bill={billFor('form')} />
      <BillPaymentForm
        isOpen={modal?.type === 'pay'}
        onClose={close}
        onSuccess={() => { close(); toast.success('Pagamento registrado.'); reload() }}
        bill={billFor('pay')}
      />
      <BillHistoryModal isOpen={modal?.type === 'history'} onClose={close} bill={billFor('history')} onPaymentUpdated={refreshHistory} />
      <ConfirmDialog
        open={modal?.type === 'delete'}
        onClose={close}
        onConfirm={async () => { if (await remove(modal.bill)) close() }}
        loading={busyId !== null}
        loadingLabel="Removendo…"
        title="Remover conta"
        confirmLabel="Remover"
        description={<>“{billFor('delete')?.title}” e o histórico de pagamentos dela serão apagados. Não dá para desfazer.</>}
      />
    </AuthenticatedLayout>
  )
}
