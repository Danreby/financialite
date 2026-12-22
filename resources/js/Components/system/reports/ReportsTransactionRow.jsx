import React from "react";
import CategoryBadge from "@/Components/common/CategoryBadge";

function formatCurrency(value) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
    minimumFractionDigits: 2,
  }).format(Number(value) || 0);
}

function formatDate(dateString) {
  if (!dateString) return "-";
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return "-";
  return date.toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function ReportsTransactionRow({ transaction, onSelect }) {
  const {
    title,
    description,
    type,
    status,
    bank_name,
    category_name,
    category_icon,
    category_color,
    installment_amount,
    amount,
    total_installments,
    display_installment,
    is_recurring,
    created_at,
  } = transaction || {};

  const valueForPeriod = type === "credit" ? installment_amount ?? amount : amount;
  const isCredit = type === "credit";
  const statusColor =
    status === "paid"
      ? "bg-success-soft text-success-strong"
      : status === "overdue"
      ? "bg-danger-soft text-danger-strong"
      : "bg-surface-sunken text-content-secondary";

  const installmentLabel =
    total_installments && total_installments > 1 && (display_installment || 1)
      ? `${display_installment || 1}/${total_installments}`
      : null;

  const statusLabel = status === "paid" ? "Pago" : status === "overdue" ? "Vencido" : "Em aberto";

  return (
    <div
      className="flex items-start justify-between gap-3 rounded-xl px-3 py-2 hover:bg-surface-sunken transition cursor-pointer"
      onClick={() => onSelect?.(transaction)}
      role={onSelect ? "button" : undefined}
      tabIndex={onSelect ? 0 : undefined}
      onKeyDown={(event) => {
        if (!onSelect) return;
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onSelect(transaction);
        }
      }}
    >
      <div className="min-w-0 space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="truncate text-sm sm:text-base font-semibold text-content-primary">
            {title}
          </p>
          {installmentLabel && (
            <span className="rounded-full bg-theme-accent-soft px-2 py-0.5 text-xs font-semibold text-theme-accent">
              {installmentLabel}
            </span>
          )}
          {is_recurring && (
            <span className="rounded-full bg-info-soft px-2 py-0.5 text-xs font-semibold text-info-strong">
              Recorrente
            </span>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs text-content-muted">
          {bank_name && <span>{bank_name}</span>}
          {category_name && (
            <CategoryBadge
              name={category_name}
              icon={category_icon}
              color={category_color}
              size="sm"
            />
          )}
          {description && <span className="truncate max-w-xs">• {description}</span>}
        </div>
        <div className="flex items-center gap-2 text-xs text-content-muted">
          <span>{isCredit ? "Crédito" : "Débito"}</span>
          <span className={`rounded-full px-2 py-0.5 ${statusColor}`}>{statusLabel}</span>
          <span>{formatDate(created_at)}</span>
        </div>
      </div>

      <div className="flex flex-col items-end gap-1">
        <span className={`text-sm sm:text-base font-semibold ${isCredit ? "text-warning-strong" : "themed-amount"}`}>
          {formatCurrency(valueForPeriod)}
        </span>
        <span className="text-xs text-content-muted">
          Valor original: {formatCurrency(amount)}
        </span>
      </div>
    </div>
  );
}
