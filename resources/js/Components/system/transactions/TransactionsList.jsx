import React, { useMemo } from "react";
import { Receipt } from "lucide-react";
import TransactionRow from "@/Components/system/transactions/TransactionRow";
import { Button, EmptyState } from "@/Components/ui";
import { formatCurrencyBRL } from "@/Lib/formatters";

function groupByDate(transactions) {
  const groups = new Map();
  for (const tx of transactions) {
    const raw = tx.created_at ?? tx.date ?? "";
    const dateKey = raw ? raw.slice(0, 10) : "—";
    if (!groups.has(dateKey)) groups.set(dateKey, []);
    groups.get(dateKey).push(tx);
  }
  return [...groups.entries()];
}

function formatGroupLabel(dateKey) {
  if (!dateKey || dateKey === "—") return "Sem data";
  try {
    const [y, m, d] = dateKey.split("-");
    const dt = new Date(Number(y), Number(m) - 1, Number(d));
    return dt.toLocaleDateString("pt-BR", { weekday: "long", day: "2-digit", month: "long" });
  } catch {
    return dateKey;
  }
}

export default function TransactionsList({ transactions = [], filtered = false, onClearFilters, onEdit, onDelete, onShowDetails }) {
  const groups = useMemo(() => groupByDate(transactions), [transactions]);

  if (!transactions.length) {
    return (
      <EmptyState
        icon={Receipt}
        title={filtered ? "Nada encontrado com esses filtros" : "Nenhuma transação ainda"}
        text={filtered ? "Tente outro período ou limpe os filtros." : "Use o botão + para registrar a primeira."}
        action={filtered && <Button variant="secondary" onClick={onClearFilters}>Limpar filtros</Button>}
      />
    );
  }

  return (
    <div className="space-y-4">
      {groups.map(([dateKey, txList]) => {
        const dayTotal = txList.reduce((sum, tx) => sum + Number(tx.amount || 0), 0);

        return (
          <div key={dateKey}>
            <div className="flex items-center justify-between px-1 mb-1">
              <span className="text-xs font-semibold text-content-muted first-letter:uppercase inline-block">
                {formatGroupLabel(dateKey)}
              </span>
              <span className="text-xs font-semibold tabular-nums text-content-secondary">
                {formatCurrencyBRL(dayTotal)}
              </span>
            </div>
            <div className="rounded-xl border border-line divide-y divide-line overflow-hidden">
              {txList.map((tx) => (
                <TransactionRow
                  key={tx.id}
                  transaction={tx}
                  onEdit={onEdit}
                  onDelete={onDelete}
                  onShowDetails={onShowDetails}
                />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
