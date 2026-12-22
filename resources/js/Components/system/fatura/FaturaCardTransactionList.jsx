import React from "react";
import ScrollArea from "@/Components/common/ScrollArea";
import { formatCurrency } from "@/Lib/formatters";

function TransactionRow({ item }) {
  const totalInstallments = item.total_installments || 1;
  const logicalInstallment =
    totalInstallments > 1
      ? item.display_installment ||
        Math.min((item.current_installment || 0) + 1, totalInstallments)
      : 1;
  const installmentAmount = item.installment_amount ?? (item.amount || 0) / totalInstallments;
  const remainingInstallments = Math.max(
    totalInstallments - (logicalInstallment - 1),
    0
  );

  const label = (() => {
    if (item.is_recurring) return "Recorrente";
    if (totalInstallments > 1)
      return `Parcela ${logicalInstallment}/${totalInstallments}`;
    return "À vista";
  })();

  return (
    <div className="flex items-center justify-between gap-3 rounded-lg bg-surface-sunken px-2.5 py-2.5 text-content-secondary">
      <div className="min-w-0 flex-1">
        <p className="truncate text-xs sm:text-sm font-medium leading-snug">
          {item.title}
        </p>
        <p className="mt-0.5 text-xs text-content-muted">
          {label}
          {totalInstallments > 1 && (
            <span className="ml-1.5 text-content-muted">
              · {remainingInstallments} restante{remainingInstallments !== 1 ? "s" : ""}
            </span>
          )}
        </p>
      </div>

      <div className="shrink-0 text-right">
        <p className="font-semibold text-xs sm:text-sm themed-amount">
          {formatCurrency(installmentAmount)}
        </p>
      </div>
    </div>
  );
}

export default function FaturaCardTransactionList({ items = [], totalToPay = 0, emptyMessage }) {
  if (items.length === 0) {
    return (
      <div className="rounded-xl border border-line bg-surface-sunken p-4 text-center">
        <p className="text-xs sm:text-sm text-content-muted">
          {emptyMessage ?? "Nenhuma transação pendente para este cartão neste mês."}
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-line bg-surface-raised shadow-sm">
      <div className="px-3 pt-3 pb-1 sm:px-4 sm:pt-3.5">
        <p className="text-xs font-semibold text-content-muted">
          Transações pendentes da fatura
        </p>
      </div>

      <ScrollArea
        maxHeightClassName="max-h-56 sm:max-h-64"
        className="px-2 pb-2 sm:px-3 sm:pb-3 space-y-1.5 mt-1.5"
      >
        {items.map((item) => (
          <TransactionRow key={item.id} item={item} />
        ))}
      </ScrollArea>

      <div className="mx-3 sm:mx-4 mb-3 flex items-center justify-between border-t border-dashed border-line pt-2">
        <span className="text-xs font-medium text-content-secondary">
          Total a pagar agora
        </span>
        <span className="text-xs sm:text-sm font-bold themed-amount">
          {formatCurrency(totalToPay)}
        </span>
      </div>
    </div>
  );
}
