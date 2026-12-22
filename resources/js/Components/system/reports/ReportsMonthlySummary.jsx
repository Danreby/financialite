import React from "react";

function formatCurrency(value) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
    minimumFractionDigits: 2,
  }).format(value || 0);
}

export default function ReportsMonthlySummary({ items = [], onSelectPeriod }) {
  if (!items || items.length === 0) {
    return (
      <p className="text-xs sm:text-sm text-content-muted">
        Nenhuma transação encontrada para os filtros atuais.
      </p>
    );
  }

  return (
    <div className="mt-2 p-3 sm:p-3 lg:p-4 ring-1 surface-card relative overflow-hidden">
      <h2 className="text-sm sm:text-base font-semibold text-content-primary mb-2">
        Resumo por mês / ano
      </h2>
      <div className="overflow-x-auto">
        <div className="max-h-[320px] md:max-h-[360px] lg:max-h-[400px] 2xl:max-h-[400px] overflow-y-auto scrollbar-custom">
          <table className="min-w-full text-xs sm:text-sm">
          <thead>
            <tr className="border-b border-line text-xs text-content-muted">
              <th className="py-2 pr-3 text-left">Mês / Ano</th>
              <th className="py-2 px-3 text-right">Total geral</th>
              <th className="py-2 px-3 text-right">Total crédito</th>
              <th className="py-2 px-3 text-right">Total débito</th>
              <th className="py-2 px-3 text-right">Parcelas</th>
              <th className="py-2 px-3 text-right">Total parcelas</th>
              <th className="py-2 pl-3 text-right">Qtd. transações</th>
              {onSelectPeriod && <th className="py-2 pl-3 text-right">Detalhar</th>}
            </tr>
          </thead>
          <tbody>
            {items.map((row) => (
              <tr
                key={row.year_month || row.month_label}
                className="border-b border-line last:border-0 hover:bg-surface-sunken"
              >
                <td className="py-1.5 pr-3 text-left text-content-primary whitespace-nowrap">
                  {row.month_label || row.year_month || "Sem data"}
                </td>
                <td className="py-1.5 px-3 text-right text-content-primary whitespace-nowrap">
                  {formatCurrency(row.total_amount)}
                </td>
                <td className="py-1.5 px-3 text-right text-success-strong whitespace-nowrap">
                  {formatCurrency(row.total_credit)}
                </td>
                <td className="py-1.5 px-3 text-right themed-amount whitespace-nowrap">
                  {formatCurrency(row.total_debit)}
                </td>
                <td className="py-1.5 px-3 text-right whitespace-nowrap">
                  {row.installment_count > 0 ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-theme-accent-soft px-2 py-0.5 text-xs font-semibold text-theme-accent">
                      {row.installment_count} parc.
                    </span>
                  ) : (
                    <span className="text-content-muted">—</span>
                  )}
                </td>
                <td className="py-1.5 px-3 text-right text-theme-accent whitespace-nowrap">
                  {row.installment_count > 0 ? formatCurrency(row.installment_total) : "—"}
                </td>
                <td className="py-1.5 pl-3 text-right text-content-secondary whitespace-nowrap">
                  {row.count}
                </td>
                {onSelectPeriod && (
                  <td className="py-1.5 pl-3 pr-2 text-right">
                    <button
                      type="button"
                      onClick={() => onSelectPeriod(row.year_month)}
                      className="inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold transition themed-outline-btn"
                    >
                      Ver período
                    </button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
