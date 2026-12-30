import { useState } from 'react'
import { Head } from '@inertiajs/react'
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout'
import FadeInContainer, { FadeInItem } from '@/Components/common/FadeInContainer'
import Pagination from '@/Components/common/Pagination'
import FaturaDetailModal from '@/Components/system/fatura/FaturaDetailModal'
import EditTransactionModal from '@/Components/system/transactions/EditTransactionModal'
import TransactionFilters from '@/Components/system/transactions/TransactionFilters'
import TransactionTotals from '@/Components/system/transactions/TransactionTotals'
import TransactionsList from '@/Components/system/transactions/TransactionsList'
import { ConfirmDialog, PageHeader } from '@/Components/ui'
import useTransactions from '@/Hooks/useTransactions'

export default function Transacao({ transactions, bankAccounts = [], categories = [], months = [], filters: initialFilters = {}, filterTotals = {} }) {
  const {
    list, totals, countLabel, filters, setFilter, reset, refresh, activeCount, toDelete, requestDelete, cancelDelete, confirmDelete, deleting,
  } = useTransactions({ transactions, filters: initialFilters, filterTotals })
  const [editing, setEditing] = useState(null)
  const [detail, setDetail] = useState(null)

  const pages = transactions?.last_page > 1 ? `, página ${transactions.current_page} de ${transactions.last_page}` : ''

  return (
    <AuthenticatedLayout>
      <Head title="Transações" />

      <FadeInContainer className="mx-auto w-full max-w-[1500px] space-y-5">
        <FadeInItem type="fast">
          <PageHeader title="Transações" subtitle={totals.count > 0 ? `${countLabel}${pages}` : 'Nenhuma transação encontrada'} />
        </FadeInItem>

        {totals.count > 0 && (
          <FadeInItem type="subtle"><TransactionTotals totals={totals} /></FadeInItem>
        )}

        <FadeInItem type="subtle">
          <section className="surface-card p-4 sm:p-5">
            <TransactionFilters
              filters={filters}
              onChange={setFilter}
              onClear={reset}
              activeCount={activeCount}
              months={months}
              bankAccounts={bankAccounts}
              categories={categories}
            />
            <TransactionsList
              transactions={list}
              filtered={activeCount > 0}
              onClearFilters={reset}
              onEdit={setEditing}
              onDelete={requestDelete}
              onShowDetails={setDetail}
            />
            <Pagination links={transactions?.links || []} />
          </section>
        </FadeInItem>
      </FadeInContainer>

      <EditTransactionModal
        isOpen={Boolean(editing)}
        onClose={() => setEditing(null)}
        transaction={editing}
        bankAccounts={bankAccounts}
        categories={categories}
        onUpdated={refresh}
      />
      <FaturaDetailModal
        isOpen={Boolean(detail)}
        onClose={() => setDetail(null)}
        item={detail}
        bankAccounts={bankAccounts}
        categories={categories}
        onUpdated={() => { setDetail(null); refresh() }}
      />
      <ConfirmDialog
        open={Boolean(toDelete)}
        onClose={cancelDelete}
        onConfirm={confirmDelete}
        loading={deleting}
        loadingLabel="Removendo…"
        title="Remover transação"
        confirmLabel="Remover"
        description={<>“{toDelete?.title}” vai para a lixeira. Você pode restaurá-la depois.</>}
      />
    </AuthenticatedLayout>
  )
}
