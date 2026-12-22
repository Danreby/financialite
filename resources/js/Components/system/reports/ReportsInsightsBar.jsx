import React from "react";
import { formatCurrencyBRL } from "@/Lib/formatters";

export default function ReportsInsightsBar({ insights }) {
  const items = [
    {
      label: "Saldo líquido (pagos)",
      value: formatCurrencyBRL(insights.netBalance || 0),
      helper: "Receitas pagas − despesas pagas",
      icon: "💰",
      tone: (insights.netBalance || 0) >= 0 ? "positive" : "negative",
    },
    {
      label: "Ticket médio",
      value: insights.averageTicket ? formatCurrencyBRL(insights.averageTicket) : "-",
      helper: "Valor médio por transação no período",
      icon: "🎫",
    },
    {
      label: "Mês de maior gasto",
      value: insights.topExpenseLabel || "-",
      helper: insights.topExpenseValue ? formatCurrencyBRL(insights.topExpenseValue) : "Sem histórico",
      icon: "📊",
    },
    {
      label: "Taxa de poupança",
      value: insights.savingsRate != null ? `${insights.savingsRate.toFixed(1)}%` : "-",
      helper: "Renda mensal − gasto médio / renda",
      icon: "🏦",
      tone: insights.savingsRate > 20 ? "positive" : insights.savingsRate > 0 ? "neutral" : "negative",
    },
    {
      label: "Média mensal",
      value: insights.monthlyAvg ? formatCurrencyBRL(insights.monthlyAvg) : "-",
      helper: "Gasto médio por mês no período",
      icon: "📅",
    },
    {
      label: "Total de transações",
      value: insights.totalTransactions != null ? String(insights.totalTransactions) : "-",
      helper: "Quantidade total no período filtrado",
      icon: "🔢",
    },
  ];

  return (
    <div className="p-3 surface-card relative overflow-hidden sm:p-3 lg:p-4 h-full">
      <h2 className="text-base sm:text-lg font-semibold text-content-primary">Insights rápidos</h2>
      <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => {
          const toneClass = item.tone === "positive"
            ? "border-success/30 bg-success-soft"
            : item.tone === "negative"
              ? "border-danger/30 bg-danger-soft"
              : "border-line bg-surface-sunken";

          return (
            <div
              key={item.label}
              className={`rounded-xl border px-3 py-2 shadow-sm ${toneClass}`}
            >
              <div className="flex items-center gap-1.5 mb-0.5">
                <span className="text-sm">{item.icon}</span>
                <p className="text-xs font-semibold text-content-secondary">
                  {item.label}
                </p>
              </div>
              <p className="text-sm sm:text-base font-bold text-content-primary">{item.value}</p>
              <p className="text-xs text-content-muted">{item.helper}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
