import React from "react";
import { PaperclipIcon } from "@/Components/common/icons/FileIcons";
import CategoryBadge from "@/Components/common/CategoryBadge";
import { formatCurrency, formatDayLabel } from "@/Lib/formatters";

export default function FaturaItemRow({
  title,
  description,
  amount,
  installment_amount,
  type,
  status,
  created_at,
  bank_name,
  total_installments,
  current_installment,
  display_installment,
  is_recurring,
  category_name,
  category_icon,
  category_color,
  anexos_count,
  onClick,
}) {
  const isCredit = type === "credit";
  const isDebit = type === "debit";
  const amountSign = "-";
  const amountColor = "themed-amount";

  const totalInstallmentsNumber = Math.max(Number(total_installments || 1), 1);
  const rawAmountNumber = Number(amount || 0) || 0;
  const displayedAmount = installment_amount != null ? Number(installment_amount) : (
    totalInstallmentsNumber > 1 ? rawAmountNumber / totalInstallmentsNumber : rawAmountNumber
  );

  const dayLabel = formatDayLabel(created_at);

  const statusLabel =
    status === "paid"
      ? "Pago"
      : status === "overdue"
      ? "Vencido"
      : "Em aberto";

  const statusColor =
    status === "paid"
      ? "bg-success-soft text-success-strong"
      : status === "overdue"
      ? "bg-danger-soft text-danger-strong"
      : "bg-surface-sunken text-content-secondary";

  const effectiveInstallmentNumber =
    total_installments && total_installments > 1
      ? display_installment || current_installment || 1
      : null;

  const installmentLabel =
    total_installments && total_installments > 1 && effectiveInstallmentNumber
      ? `${effectiveInstallmentNumber}/${total_installments}`
      : null;

  return (
    <div
			className="flex items-center justify-between gap-3 px-2 sm:px-3 lg:px-3 2xl:px-3 py-1.5 lg:py-2 2xl:py-2 rounded-xl transition cursor-pointer"
      onClick={onClick}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={onClick ? (event) => {
        if (event.key !== 'Enter' && event.key !== ' ') return;
        event.preventDefault();
        onClick(event);
      } : undefined}
    >
      <div className="flex items-center gap-2 sm:gap-3 min-w-0">
        <div className="h-8 w-8 shrink-0 lg:h-9 lg:w-9 2xl:h-9 2xl:w-9 rounded-full bg-surface-sunken flex items-center justify-center">
          <span
            className={`h-2 w-2 rounded-full ${
              isDebit || isCredit
                ? "bg-theme-accent"
                : "bg-line-strong"
            }`}
          />
        </div>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
						<p className="max-w-full truncate text-sm lg:text-base 2xl:text-base font-medium text-content-primary">
              {title}
            </p>
            {installmentLabel && (
							<span className="rounded-full bg-theme-accent-soft px-2.5 py-0.5 text-xs 2xl:text-sm font-semibold text-theme-accent">
                {installmentLabel}
              </span>
            )}
            {is_recurring && (
							<span className="rounded-full bg-info-soft px-2.5 py-0.5 text-xs font-semibold text-info-strong">
                Recorrente
              </span>
            )}
            {anexos_count > 0 && (
              <span className="inline-flex items-center gap-0.5 rounded-full bg-info-soft px-2 py-0.5 text-xs font-medium text-info-strong" title={`${anexos_count} anexo${anexos_count > 1 ? 's' : ''}`}>
                <PaperclipIcon className="w-3 h-3" />
                {anexos_count}
              </span>
            )}
          </div>
					<div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs lg:text-xs 2xl:text-xs text-content-muted">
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
        </div>
      </div>
      <div className="flex shrink-0 flex-col items-end gap-0.5 whitespace-nowrap">
				<span className={`text-sm lg:text-base 2xl:text-base font-semibold ${amountColor}`}>
          {amountSign}
          {formatCurrency(displayedAmount)}
        </span>
          <div className="flex items-center gap-2 text-xs lg:text-xs 2xl:text-xs text-content-muted">
          {dayLabel && <span>{dayLabel}</span>}
            <span className={`rounded-full px-2.5 py-0.5 text-xs ${statusColor}`}>
            {statusLabel}
          </span>
        </div>
      </div>
    </div>
  );
}
