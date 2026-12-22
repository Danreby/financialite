import React, { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
import { Link } from "@inertiajs/react";
import { toast } from "react-toastify";
import { AlertTriangle, CreditCard, Landmark, SplitSquareHorizontal, Wallet } from "lucide-react";
import Modal from "@/Components/common/Modal";
import PrimaryButton from "@/Components/common/buttons/PrimaryButton";
import SecondaryButton from "@/Components/common/buttons/SecondaryButton";
import Autocomplete from "@/Components/common/inputs/Autocomplete";
import FaturaCardTransactionList from "@/Components/system/fatura/FaturaCardTransactionList";
import { formatCurrency } from "@/Lib/formatters";

function ModeToggle({ mode, onChange }) {
  return (
    <div className="flex rounded-xl border border-line bg-surface-sunken p-1 gap-1">
      <button
        type="button"
        aria-pressed={mode === "full"}
        onClick={() => onChange("full")}
        className={`flex-1 flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition ${
          mode === "full"
            ? "bg-surface-raised text-content-primary shadow-sm"
            : "text-content-muted hover:text-content-secondary"
        }`}
      >
        <CreditCard className="w-3.5 h-3.5 shrink-0" />
        Pagar tudo
      </button>
      <button
        type="button"
        aria-pressed={mode === "partial"}
        onClick={() => onChange("partial")}
        className={`flex-1 flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition ${
          mode === "partial"
            ? "bg-surface-raised text-content-primary shadow-sm"
            : "text-content-muted hover:text-content-secondary"
        }`}
      >
        <SplitSquareHorizontal className="w-3.5 h-3.5 shrink-0" />
        Valor personalizado
      </button>
    </div>
  );
}

function PartialAmountInput({ value, onChange, remaining, totalSpent, totalPaid, error }) {
  const presets = useMemo(() => {
    if (!remaining || remaining <= 0) return [];
    const suggestions = [];
    const half = +(remaining / 2).toFixed(2);
    if (half > 0.01 && half < remaining) suggestions.push({ label: "50%", value: half });
    suggestions.push({ label: "Restante", value: remaining });
    return suggestions;
  }, [remaining]);

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-3 divide-x divide-line rounded-xl border border-line bg-surface-sunken overflow-hidden">
        <div className="flex flex-col items-center py-2.5 px-2">
          <span className="text-xs font-semibold text-content-muted">Total</span>
          <span className="text-xs sm:text-sm font-bold text-content-primary mt-0.5">{formatCurrency(totalSpent)}</span>
        </div>
        <div className="flex flex-col items-center py-2.5 px-2">
          <span className="text-xs font-semibold text-content-muted">Pago</span>
          <span className="text-xs sm:text-sm font-bold text-success-strong mt-0.5">{formatCurrency(totalPaid)}</span>
        </div>
        <div className="flex flex-col items-center py-2.5 px-2">
          <span className="text-xs font-semibold text-content-muted">A pagar</span>
          <span className="text-xs sm:text-sm font-bold themed-amount mt-0.5">{formatCurrency(remaining)}</span>
        </div>
      </div>

      <div>
        <label htmlFor="pay_partial_amount" className="mb-1.5 block text-xs font-semibold text-content-muted">
          Valor a pagar agora
        </label>
        <div className="relative">
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-content-muted">R$</span>
          <input
            id="pay_partial_amount"
            aria-invalid={Boolean(error)}
            type="number"
            inputMode="decimal"
            step="0.01"
            min="0.01"
            max={remaining}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="0,00"
            className={`w-full rounded-xl border pl-8 pr-3 py-2.5 text-sm font-semibold bg-surface-raised text-content-primary outline-none transition focus:ring-2 focus:ring-theme-accent ${
              error
                ? "border-danger/30"
                : "border-line hover:border-line"
            }`}
          />
        </div>
        {error && <p className="mt-1 text-xs text-danger-strong">{error}</p>}
      </div>

      {presets.length > 0 && (
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs text-content-muted font-medium">Sugestões:</span>
          {presets.map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => onChange(String(p.value))}
              className="rounded-full border border-line bg-surface-raised px-2.5 py-1 text-xs font-semibold text-content-secondary hover:border-theme-accent hover:text-theme-accent transition"
            >
              {p.label} · {formatCurrency(p.value)}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

const countLabel = (count) => (count === 1 ? "1 transação pendente" : `${count} transações pendentes`);

function PayConfirmation({ mode, itemCount, totalToPay, selectedCardName, monthLabel, isAllCards, onConfirm, onBack, isSubmitting }) {
  const isPartial = mode === "partial";
  return (
    <div className="space-y-4 text-sm">
      <div className="rounded-xl border border-warning/30 bg-warning-soft p-3 sm:p-4">
        <div className="flex items-start gap-2.5">
          <AlertTriangle className="mt-0.5 w-4 h-4 shrink-0 text-warning-strong" />
          <div className="space-y-1">
            <p className="text-sm font-semibold text-warning-strong">
              {isPartial ? "Confirmar pagamento parcial" : "Confirmar pagamento"}
            </p>
            <p className="text-xs text-warning-strong">
              {isPartial
                ? `Um pagamento de ${formatCurrency(totalToPay)} será registrado para a fatura de ${monthLabel}. As transações individuais não serão alteradas.`
                : isAllCards
                ? `Você está prestes a pagar ${countLabel(itemCount)} de ${monthLabel}, de todos os cartões.`
                : `Você está prestes a pagar ${countLabel(itemCount)} de ${monthLabel} do cartão "${selectedCardName}".`}
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-line bg-surface-sunken p-3 sm:p-4 space-y-2">
        <p className="text-xs font-semibold text-content-muted">Resumo</p>
        {!isPartial && (
          <div className="flex items-center justify-between text-xs">
            <span className="text-content-secondary">Transações</span>
            <span className="font-semibold text-content-primary">{itemCount}</span>
          </div>
        )}
        <div className="flex items-center justify-between text-xs">
          <span className="text-content-secondary">{isPartial ? "Valor a registrar" : "Total a debitar"}</span>
          <span className="font-bold themed-amount">{formatCurrency(totalToPay)}</span>
        </div>
      </div>

      <div className="flex flex-col-reverse sm:flex-row items-center justify-end gap-3 border-t border-line pt-4">
        <SecondaryButton type="button" onClick={onBack} disabled={isSubmitting} className="w-full sm:w-auto rounded-lg px-4 py-2 text-xs sm:text-sm font-medium">
          Voltar
        </SecondaryButton>
        <PrimaryButton type="button" disabled={isSubmitting} onClick={onConfirm} className="w-full sm:w-auto rounded-lg px-5 py-2 text-xs sm:text-sm font-semibold">
          {isSubmitting ? "Registrando…" : "Confirmar pagamento"}
        </PrimaryButton>
      </div>
    </div>
  );
}

export default function FaturaPayModal({
  isOpen,
  onClose,
  monthKey,
  monthLabel,
  items = [],
  totalSpent = 0,
  totalPaid = 0,
  bankUserId = null,
  bankAccounts = [],
  debitAccounts = [],
  onPaid,
  initialMode = "full",
}) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  // Erro 422 do servidor (saldo insuficiente, por exemplo): fica no modal, com o caminho para resolver.
  const [serverError, setServerError] = useState("");
  const [step, setStep] = useState("form");
  const [mode, setMode] = useState(initialMode);
  const [selectedCardId, setSelectedCardId] = useState(bankUserId ? String(bankUserId) : "");
  const [selectedBankAccountId, setSelectedBankAccountId] = useState("");
  const [partialAmount, setPartialAmount] = useState("");
  const [partialAmountError, setPartialAmountError] = useState("");

  useEffect(() => {
    if (isOpen) {
      setSelectedCardId(bankUserId ? String(bankUserId) : "");
      setSelectedBankAccountId("");
      setPartialAmount("");
      setPartialAmountError("");
      setServerError("");
      setStep("form");
      setMode(initialMode);
    }
  }, [isOpen, bankUserId, initialMode]);

  const cardOptions = useMemo(() => bankAccounts.map((a) => ({ value: String(a.id), label: a.name })), [bankAccounts]);
  const bankAccountOptions = useMemo(
    () => debitAccounts.map((a) => ({ value: String(a.id), label: `${a.name} · ${formatCurrency(a.balance)}` })),
    [debitAccounts]
  );

  const remaining = Math.max(0, totalSpent - totalPaid);

  const pendingItems = useMemo(() => {
    const pending = items.filter((item) => item.status !== "paid" && !item.is_recurring);
    if (!selectedCardId) return pending;
    return pending.filter((item) => String(item.bank_user_id) === selectedCardId);
  }, [items, selectedCardId]);

  const recurringItems = useMemo(() => {
    const recurring = items.filter((item) => item.is_recurring && item.status !== "paid");
    if (!selectedCardId) return recurring;
    return recurring.filter((item) => String(item.bank_user_id) === selectedCardId);
  }, [items, selectedCardId]);

  const recurringTotal = useMemo(
    () => recurringItems.reduce((sum, item) => sum + Number(item.installment_amount ?? item.amount ?? 0), 0),
    [recurringItems]
  );

  const payableItems = useMemo(() => [...pendingItems, ...recurringItems], [pendingItems, recurringItems]);

  const fullTotalToPay = useMemo(
    () => pendingItems.reduce((sum, item) => {
      const installments = Math.max(item.total_installments || 1, 1);
      const installmentAmount = item.installment_amount ?? (item.amount || 0) / installments;
      return sum + installmentAmount;
    }, 0) + recurringTotal,
    [pendingItems, recurringTotal]
  );

  const selectedCardName = useMemo(() => bankAccounts.find((a) => String(a.id) === selectedCardId)?.name ?? null, [bankAccounts, selectedCardId]);
  const selectedBankAccount = useMemo(() => debitAccounts.find((a) => String(a.id) === selectedBankAccountId) ?? null, [debitAccounts, selectedBankAccountId]);

  const parsedPartialAmount = useMemo(() => { const n = parseFloat(partialAmount); return isNaN(n) ? 0 : n; }, [partialAmount]);

  const activeTotalToPay = mode === "full" ? fullTotalToPay : parsedPartialAmount;
  const isInsufficientBalance = selectedBankAccount && activeTotalToPay > 0 && selectedBankAccount.balance < activeTotalToPay;
  const isAllCards = !selectedCardId;

  const canProceed = useMemo(() => {
    if (isSubmitting) return false;
    if (mode === "full") return pendingItems.length > 0 || recurringTotal > 0;
    return parsedPartialAmount > 0 && parsedPartialAmount <= remaining + 0.009 && remaining > 0;
  }, [isSubmitting, mode, pendingItems.length, recurringTotal, parsedPartialAmount, remaining]);

  const handleCardSelect = useCallback((v) => setSelectedCardId(v ? String(v) : ""), []);
  const handleBankAccountSelect = useCallback((v) => setSelectedBankAccountId(v ? String(v) : ""), []);

  const handlePartialAmountChange = (raw) => {
    setPartialAmount(raw);
    setPartialAmountError("");
  };

  const validatePartial = () => {
    if (!partialAmount || parsedPartialAmount <= 0) { setPartialAmountError("Informe um valor maior que R$ 0,00."); return false; }
    if (parsedPartialAmount > remaining + 0.009) { setPartialAmountError(`O valor não pode exceder ${formatCurrency(remaining)}.`); return false; }
    return true;
  };

  const handleRequestPay = () => {
    if (mode === "partial" && !validatePartial()) return;
    if (!canProceed) return;
    setStep("confirm");
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    setServerError("");
    toast.dismiss();
    try {
      if (mode === "full") {
        await axios.post(route("transacoes.pay_month"), {
          month: monthKey,
          bank_user_id: selectedCardId || null,
          bank_account_id: selectedBankAccountId || null,
        });
        toast.success("Pagamentos registrados com sucesso.");
      } else {
        await axios.post(route("transacoes.pay_partial"), {
          month: monthKey,
          amount: parsedPartialAmount,
          bank_user_id: selectedCardId || null,
          bank_account_id: selectedBankAccountId || null,
        });
        toast.success(`Pagamento de ${formatCurrency(parsedPartialAmount)} registrado.`);
      }
      if (onPaid) onPaid();
      if (onClose) onClose();
    } catch (error) {
      console.error(error);
      const data = error.response?.data;
      const message = data?.error ?? data?.message ?? (mode === "full" ? "Erro ao registrar pagamentos do mês." : "Erro ao registrar pagamento parcial.");
      if (error.response?.status === 422) setServerError(message);
      else toast.error(message);
      setStep("form");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => { if (!isSubmitting && onClose) onClose(); };

  if (step === "confirm") {
    return (
      <Modal isOpen={isOpen} onClose={handleClose} maxWidth="md" title={`Pagar fatura de ${monthLabel}`}>
        <PayConfirmation
          mode={mode}
          itemCount={payableItems.length}
          totalToPay={activeTotalToPay}
          selectedCardName={selectedCardName}
          monthLabel={monthLabel}
          isAllCards={isAllCards}
          onConfirm={handleSubmit}
          onBack={() => setStep("form")}
          isSubmitting={isSubmitting}
        />
      </Modal>
    );
  }

  return (
    <Modal isOpen={isOpen} onClose={handleClose} maxWidth="md" title={`Pagar fatura de ${monthLabel}`}>
      <div className="space-y-4 text-sm">
        {serverError && (
          <div role="alert" className="rounded-xl border border-danger/30 bg-danger-soft p-3 text-sm text-danger-strong">
            <p className="font-medium">{serverError}</p>
            {selectedBankAccountId && (
              <Link href={route("bancos.index")} className="mt-1 inline-block py-1 underline underline-offset-2">
                Ver minhas contas
              </Link>
            )}
          </div>
        )}
        <ModeToggle mode={mode} onChange={setMode} />

        {mode === "full" && (
          <>
            <div className="rounded-xl border border-line bg-surface-sunken p-3 sm:p-4">
              <label className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-content-muted">
                <CreditCard className="w-3.5 h-3.5 shrink-0" />
                Filtrar por cartão
                <span className="ml-1 rounded-full bg-surface-sunken px-1.5 py-0.5 text-xs font-normal text-content-muted">Opcional</span>
              </label>
              <Autocomplete options={cardOptions} value={selectedCardId} onChange={handleCardSelect} placeholder="Todos os cartões (sem filtro)…" name="pay_card_id" />
            </div>

            <div className="rounded-xl border border-line bg-surface-sunken p-3 sm:p-4">
              <label className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-content-muted">
                <Landmark className="w-3.5 h-3.5 shrink-0" />
                Conta para débito
                <span className="ml-1 rounded-full bg-surface-sunken px-1.5 py-0.5 text-xs font-normal text-content-muted">Opcional</span>
              </label>
              <Autocomplete options={bankAccountOptions} value={selectedBankAccountId} onChange={handleBankAccountSelect} placeholder="Selecione a conta…" name="pay_bank_account_id" />
              {selectedBankAccount && (
                <div className="mt-2 space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-content-muted">Saldo disponível</span>
                    <span className={`font-semibold ${isInsufficientBalance ? "text-danger-strong" : "text-success-strong"}`}>
                      {formatCurrency(selectedBankAccount.balance)}
                    </span>
                  </div>
                  {fullTotalToPay > 0 && (
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-content-muted">Saldo após pagamento</span>
                      <span className={`font-medium ${isInsufficientBalance ? "text-danger-strong" : "text-content-secondary"}`}>
                        {formatCurrency(selectedBankAccount.balance - fullTotalToPay)}
                      </span>
                    </div>
                  )}
                  {isInsufficientBalance && (
                    <div className="flex items-center gap-1.5 mt-1 text-xs text-warning-strong">
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                      <span>Saldo insuficiente para cobrir o valor total</span>
                    </div>
                  )}
                </div>
              )}
            </div>

            <FaturaCardTransactionList
              items={payableItems}
              totalToPay={fullTotalToPay}
              emptyMessage={isAllCards ? "Nenhuma transação pendente para este mês." : "Nenhuma transação pendente para este cartão neste mês."}
            />
            {pendingItems.length > 0 && (
              <p className="text-xs text-content-muted">
                Parcelas serão marcadas como pagas somente após quitar todas as prestações.
              </p>
            )}
          </>
        )}

        {mode === "partial" && (
          <>
            <PartialAmountInput
              value={partialAmount}
              onChange={handlePartialAmountChange}
              remaining={remaining}
              totalSpent={totalSpent}
              totalPaid={totalPaid}
              error={partialAmountError}
            />
            <div className="rounded-xl border border-line bg-surface-sunken p-3 sm:p-4">
              <label className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-content-muted">
                <Landmark className="w-3.5 h-3.5 shrink-0" />
                Conta para débito
                <span className="ml-1 rounded-full bg-surface-sunken px-1.5 py-0.5 text-xs font-normal text-content-muted">Opcional</span>
              </label>
              <Autocomplete options={bankAccountOptions} value={selectedBankAccountId} onChange={handleBankAccountSelect} placeholder="Selecione a conta…" name="pay_partial_bank_account_id" />
              {selectedBankAccount && (
                <div className="mt-2 space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-content-muted">Saldo disponível</span>
                    <span className={`font-semibold ${isInsufficientBalance ? "text-danger-strong" : "text-success-strong"}`}>
                      {formatCurrency(selectedBankAccount.balance)}
                    </span>
                  </div>
                  {parsedPartialAmount > 0 && (
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-content-muted">Saldo após pagamento</span>
                      <span className={`font-medium ${isInsufficientBalance ? "text-danger-strong" : "text-content-secondary"}`}>
                        {formatCurrency(selectedBankAccount.balance - parsedPartialAmount)}
                      </span>
                    </div>
                  )}
                  {isInsufficientBalance && (
                    <div className="flex items-center gap-1.5 mt-1 text-xs text-warning-strong">
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                      <span>Saldo insuficiente para cobrir este valor</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          </>
        )}
      </div>

      <div className="mt-5 flex flex-col-reverse sm:flex-row items-center justify-end gap-3 border-t border-line pt-4">
        <SecondaryButton type="button" onClick={handleClose} disabled={isSubmitting} className="w-full sm:w-auto rounded-lg px-4 py-2 text-xs sm:text-sm font-medium">
          Cancelar
        </SecondaryButton>
        <PrimaryButton type="button" disabled={!canProceed} onClick={handleRequestPay} className="w-full sm:w-auto rounded-lg px-5 py-2 text-xs sm:text-sm font-semibold">
          {mode === "full"
            ? selectedCardName
              ? `Pagar · ${selectedCardName}`
              : `Pagar tudo (${payableItems.length} transaç${payableItems.length === 1 ? "ão" : "ões"})`
            : parsedPartialAmount > 0
            ? `Pagar · ${formatCurrency(parsedPartialAmount)}`
            : "Pagar"}
        </PrimaryButton>
      </div>
    </Modal>
  );
}
