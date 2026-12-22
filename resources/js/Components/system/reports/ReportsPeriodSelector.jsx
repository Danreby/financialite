import React from "react";
import PrimaryButton from "@/Components/common/buttons/PrimaryButton";

export default function ReportsPeriodSelector({
  periods = [],
  selectedKey,
  onChange,
  onOpen,
  isLoading = false,
}) {
  const hasPeriods = periods && periods.length > 0;
  const safeValue = selectedKey || (hasPeriods ? periods[periods.length - 1]?.key : "");

  return (
    <div className="p-3 surface-card relative overflow-hidden sm:p-3 lg:p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-base sm:text-lg font-semibold text-content-primary">
            Fatura por período
          </h2>
          <p className="text-xs sm:text-sm text-content-secondary mt-1">
            Escolha um mês/ano para visualizar a fatura e todas as transações daquele período.
          </p>
        </div>
        {isLoading && (
          <span className="text-xs text-content-muted">Carregando...</span>
        )}
      </div>

      <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-stretch">
        <select
          value={safeValue}
          onChange={(event) => onChange?.(event.target.value)}
          disabled={!hasPeriods || isLoading}
          className="w-full rounded-lg border border-line bg-surface-raised px-3 py-2 text-xs sm:text-sm shadow-sm themed-focus text-content-primary sm:min-w-[230px]"
        >
          {hasPeriods ? (
            periods.map((period) => (
              <option key={period.key} value={period.key}>
                {period.label} — {period.count} transações
              </option>
            ))
          ) : (
            <option value="">Nenhum período disponível</option>
          )}
        </select>

        <PrimaryButton
          type="button"
          onClick={() => onOpen?.(safeValue)}
          disabled={!hasPeriods || !safeValue || isLoading}
          className="h-[42px] sm:h-[42px] rounded-full px-4 text-xs font-semibold w-full sm:w-auto flex items-center justify-center whitespace-nowrap"
        >
          Ver fatura
        </PrimaryButton>
      </div>

      <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 text-xs sm:text-sm text-content-secondary">
        <p>
          Períodos detectados: <span className="font-semibold text-content-primary">{periods.length}</span>
        </p>
        <p className="sm:text-right">
          Último período: {hasPeriods ? periods[periods.length - 1]?.label : "-"}
        </p>
      </div>
    </div>
  );
}
