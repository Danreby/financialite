import { useState } from 'react'
import { Head } from '@inertiajs/react'
import { AlertTriangle, CalendarClock, ReceiptText } from 'lucide-react'
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout'
import FadeInContainer, { FadeInItem } from '@/Components/common/FadeInContainer'
import DueDayModal from '@/Components/system/fatura/DueDayModal'
import FaturaFiltersBar from '@/Components/system/fatura/FaturaFiltersBar'
import FaturaMonthCarousel from '@/Components/system/fatura/FaturaMonthCarousel'
import FaturaMonthSection from '@/Components/system/fatura/FaturaMonthSection'
import FaturaPendingExportButton from '@/Components/system/fatura/FaturaPendingExportButton'
import { Button, EmptyState, PageHeader } from '@/Components/ui'
import useFatura from '@/Hooks/useFatura'

export default function Fatura({ monthlyGroups = [], bankAccounts = [], debitAccounts = [], categories = [], filters: initialFilters = {}, currentMonthKey = null }) {
  const {
    months, filters, setFilter, selectedGroup, selectMonth, openMonthKey, selectedAccount, savingDueDay, saveDueDay, refresh,
  } = useFatura({ monthlyGroups, bankAccounts, filters: initialFilters, currentMonthKey })
  const [dueDayOpen, setDueDayOpen] = useState(false)

  const lateCharges = months.filter((month) => month.has_remaining_post_payment)
  const hasFilter = Boolean(filters.bank_user_id || filters.category_id)

  return (
    <AuthenticatedLayout>
      <Head title="Fatura" />

      <FadeInContainer className="mx-auto w-full max-w-[1500px] space-y-5">
        <FadeInItem type="fast" className="space-y-4">
          <PageHeader
            title="Fatura"
            subtitle="As compras do cartão agrupadas pelo mês em que são cobradas."
            actions={
              <>
                {selectedAccount && (
                  <Button variant="secondary" icon={CalendarClock} onClick={() => setDueDayOpen(true)}>
                    {selectedAccount.due_day ? 'Mudar vencimento' : 'Definir vencimento'}
                  </Button>
                )}
                <FaturaPendingExportButton monthlyGroups={months} filters={filters} />
              </>
            }
          />
          <FaturaFiltersBar
            bankAccounts={bankAccounts}
            categories={categories}
            filters={filters}
            onFilterChange={setFilter}
            months={months}
            monthValue={selectedGroup?.month_key}
            onMonthChange={selectMonth}
          />
        </FadeInItem>

        {lateCharges.length > 0 && (
          <FadeInItem type="fast">
            <div className="flex items-start gap-3 rounded-card border border-warning/30 bg-warning-soft px-4 py-3 text-warning-strong">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold">Entraram cobranças depois do pagamento destas faturas</p>
                <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1">
                  {lateCharges.map((month) => (
                    <button
                      key={month.month_key}
                      type="button"
                      onClick={() => selectMonth(month.month_key)}
                      className="py-1 text-sm underline underline-offset-2 hover:no-underline"
                    >
                      {month.month_label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </FadeInItem>
        )}

        <FadeInItem type="subtle" className="space-y-5">
          {selectedGroup ? (
            <>
              <FaturaMonthCarousel
                months={months}
                selectedMonthKey={selectedGroup.month_key}
                onChangeMonth={selectMonth}
              />
              <FaturaMonthSection
                key={selectedGroup.month_key}
                month={selectedGroup}
                bankUserId={filters.bank_user_id || null}
                bankAccounts={bankAccounts}
                debitAccounts={debitAccounts}
                categories={categories}
                dueDay={selectedAccount?.due_day ?? null}
                closingDay={selectedAccount?.closing_day ?? null}
                onPaid={refresh}
                onUpdated={refresh}
                isCurrentPending={selectedGroup.month_key === openMonthKey && !selectedGroup.is_paid}
              />
            </>
          ) : (
            <div className="surface-card">
              <EmptyState
                icon={ReceiptText}
                title={hasFilter ? 'Nenhuma fatura com esses filtros' : 'Você ainda não tem faturas'}
                text={hasFilter ? 'Troque o cartão ou a categoria para ver outras cobranças.' : 'As compras no crédito aparecem aqui, no mês em que o cartão cobra.'}
                action={hasFilter && (
                  <Button variant="secondary" onClick={() => { setFilter('bank_user_id', ''); setFilter('category_id', '') }}>
                    Limpar filtros
                  </Button>
                )}
              />
            </div>
          )}
        </FadeInItem>
      </FadeInContainer>

      <DueDayModal
        open={dueDayOpen}
        onClose={() => setDueDayOpen(false)}
        account={selectedAccount}
        saving={savingDueDay}
        onSave={saveDueDay}
      />
    </AuthenticatedLayout>
  )
}
