import React from "react";
import { CreditCard, ArrowDownLeft, RefreshCw, Paperclip } from "lucide-react";
import Tooltip from "@/Components/common/Tooltip";
import RemoveIcon from "@/Components/common/icons/RemoveIcon";
import EditIcon from "@/Components/common/icons/EditIcon";
import { getIconEmoji } from "@/Utils/categoryIcons";
import { formatCurrency, formatDate } from "@/Lib/formatters";

const STATUS_CONFIG = {
  overdue: { label: "Vencida", cls: "bg-danger-soft text-danger-strong" },
  unpaid: { label: "Pendente", cls: "bg-warning-soft text-warning-strong" },
  paid: { label: "Paga", cls: "bg-success-soft text-success-strong" },
};

function StatusBadge({ status }) {
  const cfg = STATUS_CONFIG[status];
  if (!cfg) return null;
  return (
    <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${cfg.cls}`}>
      {cfg.label}
    </span>
  );
}

function CategoryDot({ icon, name, color }) {
  const emoji = icon ? (getIconEmoji(icon) || icon) : null;
  return (
    <span className="inline-flex items-center gap-1 text-xs text-content-muted">
      {emoji ? (
        <span className="text-sm leading-none">{emoji}</span>
      ) : (
        <span
          className="inline-block h-2 w-2 rounded-full flex-shrink-0"
          style={{ backgroundColor: color || "#9ca3af" }}
        />
      )}
      {name}
    </span>
  );
}

export default function TransactionRow({ transaction, onEdit, onDelete, onShowDetails }) {
  const {
    title,
    description,
    amount,
    type,
    status,
    created_at,
    bank_name,
    category_name,
    category_icon,
    category_color,
    total_installments,
    current_installment,
    is_recurring,
    anexos_count,
  } = transaction;

  const isCredit = type === "credit";
  const installments = Math.max(Number(total_installments || 1), 1);
  const currentInst = Number(current_installment || 0);
  const showInstallments = installments > 1;
  const installmentDisplay = showInstallments ? `${currentInst}/${installments}` : null;

  const handleRowClick = () => onShowDetails?.(transaction);
  const stopAnd = (fn) => (e) => { e.stopPropagation(); fn?.(transaction); };

  return (
    <div
      className="group relative flex items-center gap-3 px-3 py-3 rounded-xl hover:bg-surface-sunken transition-colors cursor-pointer"
      onClick={handleRowClick}
      onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); handleRowClick(); } }}
      role={onShowDetails ? "button" : undefined}
      tabIndex={onShowDetails ? 0 : undefined}
    >
      <div
        className={`hidden sm:flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl ${
          isCredit
            ? "bg-theme-accent-soft text-theme-accent"
            : "bg-danger-soft text-danger-strong"
        }`}
      >
        {isCredit ? <CreditCard className="h-4 w-4" /> : <ArrowDownLeft className="h-4 w-4" />}
      </div>

      <div
        className={`sm:hidden absolute left-0 top-2 bottom-2 w-1 rounded-r-full ${
          isCredit ? "bg-theme-accent" : "bg-danger"
        }`}
      />

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
          <p className="text-sm font-medium text-content-primary truncate max-w-[200px] sm:max-w-none">
            {title}
          </p>
          <StatusBadge status={status} />
          {is_recurring && (
            <Tooltip label="Recorrente">
              <span className="inline-flex items-center gap-0.5 rounded-full bg-theme-accent-soft px-1.5 py-0.5 text-xs font-semibold text-theme-accent">
                <RefreshCw className="h-2.5 w-2.5" />
                <span className="hidden xs:inline">Recorrente</span>
              </span>
            </Tooltip>
          )}
          {anexos_count > 0 && (
            <Tooltip label={`${anexos_count} anexo${anexos_count > 1 ? "s" : ""}`}>
              <span className="inline-flex items-center gap-0.5 rounded-full bg-info-soft px-1.5 py-0.5 text-xs font-medium text-info-strong">
                <Paperclip className="h-2.5 w-2.5" />
                {anexos_count}
              </span>
            </Tooltip>
          )}
        </div>

        <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5">
          {category_name && (
            <CategoryDot icon={category_icon} name={category_name} color={category_color} />
          )}
          {bank_name && (
            <span className="text-xs text-content-muted">
              {bank_name}
              {installmentDisplay && (
                <span className="ml-1 rounded bg-theme-accent-soft px-1 py-px text-xs font-semibold text-theme-accent">
                  {installmentDisplay}
                </span>
              )}
            </span>
          )}
          {description && (
            <span className="hidden sm:inline text-xs text-content-muted truncate max-w-[160px]">
              {description}
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-col items-end gap-0.5 flex-shrink-0 ml-1">
        <span
          className={`text-sm font-bold tabular-nums ${
            isCredit
              ? "text-theme-accent"
              : "text-danger-strong"
          }`}
        >
          {isCredit ? "" : "-"}{formatCurrency(amount)}
        </span>
        <span className="text-xs text-content-muted tabular-nums">
          {formatDate(created_at)}
        </span>
      </div>

      <div className="hidden sm:flex items-center gap-1 flex-shrink-0 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 [@media(hover:none)]:opacity-100 transition-opacity">
        <Tooltip label="Editar">
          <button
            type="button"
            onClick={stopAnd(onEdit)}
            aria-label={`Editar ${title}`}
            className="rounded-lg p-1.5 text-content-muted hover:text-content-secondary hover:bg-surface-sunken transition-colors"
          >
            <EditIcon type={1} size={16} />
          </button>
        </Tooltip>
        <Tooltip label="Remover">
          <button
            type="button"
            onClick={stopAnd(onDelete)}
            aria-label={`Remover ${title}`}
            className="rounded-lg p-1.5 text-content-muted hover:text-danger-strong hover:bg-danger-soft transition-colors"
          >
            <RemoveIcon type={1} size={16} />
          </button>
        </Tooltip>
      </div>
    </div>
  );
}
