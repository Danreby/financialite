import Modal from '@/Components/common/Modal'
import { Skeleton } from '@/Components/ui'
import { formatCurrencyBRL } from '@/Lib/formatters'

/** Lançamentos de um mês. `transactions: null` quer dizer que ainda está carregando. */
export default function ReportsPeriodModal({ period, onClose, onSelect }) {
  const transactions = period?.transactions

  return (
    <Modal
      isOpen={Boolean(period)}
      onClose={onClose}
      maxWidth="3xl"
      title={period?.label ?? ''}
      description={period ? `${formatCurrencyBRL(period.total)}: ${formatCurrencyBRL(period.credit)} no crédito e ${formatCurrencyBRL(period.debit)} no débito.` : undefined}
    >
      {transactions === null ? (
        <div aria-busy="true" className="space-y-3">
          <span className="sr-only">Carregando lançamentos</span>
          {[0, 1, 2, 3].map((i) => <Skeleton key={i} shape="block" className="h-12 w-full" />)}
        </div>
      ) : (
        <ul className="-mx-2 divide-y divide-line">
          {transactions?.map((tx) => (
            <li key={`${tx.key}-${tx.display_installment ?? 0}`}>
              <button type="button" onClick={() => onSelect(tx)} className="flex min-h-[44px] w-full items-center justify-between gap-3 rounded-lg px-2 py-2.5 text-left hover:bg-surface-sunken">
                <span className="min-w-0">
                  <span className="block truncate text-sm font-medium text-content-primary">{tx.title}</span>
                  <span className="block truncate text-xs text-content-muted">
                    {[tx.type === 'credit' ? tx.bank_name ?? 'Crédito' : 'Débito', tx.category_name ?? 'Sem categoria', tx.total_installments > 1 && tx.display_installment ? `parcela ${tx.display_installment} de ${tx.total_installments}` : null].filter(Boolean).join(', ')}
                  </span>
                </span>
                <span className="shrink-0 text-right">
                  <span className="block text-sm font-semibold tabular-nums text-content-primary">{formatCurrencyBRL(tx.value)}</span>
                  <span className={`block text-xs ${tx.payment_status === 'paid' ? 'text-success-strong' : 'text-content-muted'}`}>{tx.payment_status === 'paid' ? 'Pago' : 'A pagar'}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </Modal>
  )
}
