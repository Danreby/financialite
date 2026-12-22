import React from "react";
import Modal from "@/Components/common/Modal";
import ScrollArea from "@/Components/common/ScrollArea";
import CategoryBadge from "@/Components/common/CategoryBadge";
import { formatCurrencyBRL } from "@/Lib/formatters";

export default function ReportsPeriodModal({ isOpen, onClose, period, onSelectTransaction }) {
  if (!period) return null;

  const { label, total_credit, total_debit, total_amount, transactions = [] } = period;

  const paidCount = transactions.filter((tx) => tx.status === "paid").length;
  const overdueCount = transactions.filter((tx) => tx.status === "overdue").length;
  const openCount = transactions.length - paidCount - overdueCount;
  const shouldScroll = transactions.length > 10;

  return (
    <Modal isOpen={isOpen} onClose={onClose} maxWidth="4xl" title={`Fatura de ${label}`}>
      <div className="space-y-4">
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
          <SummaryPill label="Total do período" value={formatCurrencyBRL(total_amount)} emphasize />
          <SummaryPill label="Total crédito" value={formatCurrencyBRL(total_credit)} tone="credit" />
          <SummaryPill label="Total débito" value={formatCurrencyBRL(total_debit)} tone="debit" />
          <SummaryPill
            label="Status"
            value={`${paidCount} pagos • ${openCount} em aberto${overdueCount ? ` • ${overdueCount} vencidos` : ""}`}
          />
        </div>

        <div className="border ring-1 surface-card relative overflow-hidden">
          <div className="flex items-center justify-between px-3 py-2 sm:px-4">
            <div>
              <h3 className="text-sm sm:text-base font-semibold text-content-primary">Transações do período</h3>
              <p className="text-xs text-content-muted">{transactions.length} item(s)</p>
            </div>
            {shouldScroll && (
              <span className="text-xs text-content-muted">
                Rolagem ativada (mais de 10 registros)
              </span>
            )}
          </div>

          {transactions.length === 0 ? (
            <p className="px-4 pb-4 text-xs sm:text-sm text-content-muted">Nenhuma transação encontrada.</p>
          ) : (
            <div className="overflow-x-auto">
              {shouldScroll ? (
                <ScrollArea maxHeightClassName="max-h-[360px] md:max-h-[380px] lg:max-h-[400px]">
                  <TableContent transactions={transactions} onSelectTransaction={onSelectTransaction} />
                </ScrollArea>
              ) : (
                <TableContent transactions={transactions} onSelectTransaction={onSelectTransaction} />
              )}
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
}

function TableContent({ transactions, onSelectTransaction }) {
  return (
    <table className="min-w-full text-xs">
      <thead>
        <tr className="border-b border-line text-content-muted">
          <th className="px-3 py-2 text-left">Título</th>
          <th className="px-3 py-2 text-left">Tipo</th>
          <th className="px-3 py-2 text-left">Status</th>
          <th className="px-3 py-2 text-right">Valor período</th>
          <th className="px-3 py-2 text-right">Valor total</th>
          <th className="px-3 py-2 text-left">Cartão</th>
          <th className="px-3 py-2 text-left">Categoria</th>
          <th className="px-3 py-2 text-left">Data</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-line">
        {transactions.map((tx) => {
          const periodValue = tx.type === "credit" ? tx.installment_amount ?? tx.amount : tx.amount;
          const statusLabel = tx.status === "paid" ? "Pago" : tx.status === "overdue" ? "Vencido" : "Em aberto";
          const typeLabel = tx.type === "credit" ? "Crédito" : "Débito";

          return (
            <tr
              key={tx.id}
              className="hover:bg-surface-sunken cursor-pointer"
              onClick={() => onSelectTransaction?.(tx)}
            >
              <td className="px-3 py-2 text-content-primary whitespace-nowrap">{tx.title}</td>
              <td className="px-3 py-2 text-content-secondary whitespace-nowrap">{typeLabel}</td>
              <td className="px-3 py-2 whitespace-nowrap">
                <span
                  className={
                    "rounded-full px-2.5 py-0.5 text-xs font-semibold " +
                    (tx.status === "paid"
                      ? "bg-success-soft text-success-strong"
                      : tx.status === "overdue"
                      ? "bg-danger-soft text-danger-strong"
                      : "bg-surface-sunken text-content-secondary")
                  }
                >
                  {statusLabel}
                </span>
              </td>
              <td className="px-3 py-2 text-right themed-amount whitespace-nowrap">
                {formatCurrencyBRL(periodValue)}
              </td>
              <td className="px-3 py-2 text-right text-content-primary whitespace-nowrap">
                {formatCurrencyBRL(tx.amount)}
              </td>
              <td className="px-3 py-2 text-content-secondary whitespace-nowrap">
                {tx.bank_name || "-"}
              </td>
              <td className="px-3 py-2 whitespace-nowrap">
                {tx.category_name ? (
                  <CategoryBadge
                    name={tx.category_name}
                    icon={tx.category_icon}
                    color={tx.category_color}
                    size="sm"
                  />
                ) : (
                  <span className="text-content-muted">-</span>
                )}
              </td>
              <td className="px-3 py-2 text-content-secondary whitespace-nowrap">
                {formatDate(tx.created_at)}
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

function SummaryPill({ label, value, tone, emphasize = false }) {
  const toneClasses =
    tone === "credit"
      ? "text-success-strong"
      : tone === "debit"
      ? "themed-amount"
      : "text-content-primary";

  return (
    <div className="rounded-xl border border-line bg-surface-sunken px-3 py-2 shadow-sm">
      <p className="text-xs font-semibold text-content-secondary">
        {label}
      </p>
      <p className={`text-sm sm:text-base font-bold ${emphasize ? "text-content-primary" : toneClasses}`}>
        {value}
      </p>
    </div>
  );
}

function formatDate(dateString) {
  if (!dateString) return "-";
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return "-";
  return date.toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric" });
}
