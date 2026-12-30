import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { Pencil, Check, Loader2, RotateCcw, Trash2 } from "lucide-react";
import Modal from "@/Components/common/Modal";
import AnexoSection from "@/Components/system/anexo/AnexoSection";
import FloatLabelField from "@/Components/common/inputs/FloatLabelField";
import FloatLabelSelect from "@/Components/common/inputs/FloatLabelSelect";
import CategoryBadge from "@/Components/common/CategoryBadge";
import { formatCurrency } from "@/Lib/formatters";
import { toISODate } from "@/Lib/dates";
import { errorMessage } from "@/Lib/formErrors";

function formatFullDate(dateString) {
  if (!dateString) return "-";
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return "-";
  const day = date.getDate().toString().padStart(2, "0");
  const month = (date.getMonth() + 1).toString().padStart(2, "0");
  const year = date.getFullYear();
  const hours = date.getHours().toString().padStart(2, "0");
  const minutes = date.getMinutes().toString().padStart(2, "0");
  return `${day}/${month}/${year} ${hours}:${minutes}`;
}

// Na fatura, status e paid_date são da parcela do mês; os da compra vêm em
// transacao_status e transacao_paid_date. A edição é sempre da compra.
function buildEditData(item) {
  if (!item) return {};
  const paidDate = "transacao_status" in item ? item.transacao_paid_date : item.paid_date;
  return {
    title: item.title || "",
    description: item.description || "",
    amount: item.amount != null ? String(item.amount) : "",
    type: item.type || "debit",
    status: item.transacao_status ?? item.status ?? "unpaid",
    category_id: item.category_id ? String(item.category_id) : "",
    bank_user_id: item.bank_user_id ? String(item.bank_user_id) : "",
    paid_date: paidDate
      ? paidDate.slice(0, 10)
      : toISODate(),
    total_installments: item.total_installments
      ? String(item.total_installments)
      : "1",
  };
}

export default function FaturaDetailModal({
  isOpen,
  onClose,
  item,
  bankAccounts = [],
  categories = [],
  onUpdated,
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editData, setEditData] = useState({});
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setIsEditing(false);
      setIsConfirmingDelete(false);
    }
  }, [isOpen]);

  useEffect(() => {
    setEditData(buildEditData(item));
  }, [item]);

  const handleStartEdit = useCallback(() => setIsEditing(true), []);

  const handleCancelEdit = useCallback(() => {
    setEditData(buildEditData(item));
    setIsEditing(false);
  }, [item]);

  const handleClose = useCallback(() => {
    if (isDeleting) return;
    setIsEditing(false);
    setIsConfirmingDelete(false);
    onClose();
  }, [onClose, isDeleting]);

  const handleDelete = useCallback(async () => {
    if (!item || isDeleting) return;
    const realId = item.transacao_id || item.id;
    if (!realId) return;

    setIsDeleting(true);
    toast.dismiss();

    try {
      await axios.delete(route("transacoes.destroy", realId));

      const undo = async () => {
        try {
          await axios.post(route("transacoes.restore", realId));
          toast.success("Transação restaurada.");
          if (onUpdated) onUpdated();
        } catch (error) {
          toast.error(errorMessage(error, "Não deu para restaurar a transação."));
        }
      };

      toast.success(
        ({ closeToast }) => (
          <div className="flex items-center justify-between gap-3">
            <span>Transação removida.</span>
            <button
              type="button"
              onClick={() => {
                closeToast();
                undo();
              }}
              className="rounded-md px-2 py-1 text-xs font-semibold underline underline-offset-2 hover:opacity-80"
            >
              Desfazer
            </button>
          </div>
        ),
        { autoClose: 6000 }
      );

      setIsConfirmingDelete(false);
      onClose();
      if (onUpdated) onUpdated();
    } catch (error) {
      console.error(error);
      toast.error(errorMessage(error, "Erro ao remover transação."));
    } finally {
      setIsDeleting(false);
    }
  }, [item, isDeleting, onClose, onUpdated]);

  const handleFieldChange = useCallback((field, value) => {
    setEditData((prev) => ({ ...prev, [field]: value }));
  }, []);

  const handleSave = useCallback(async () => {
    if (!item || isSubmitting) return;
    const realId = item.transacao_id || item.id;
    if (!realId) return;

    if (!editData.title?.trim()) {
      toast.error("Informe o título da transação.");
      return;
    }
    if (!editData.amount || Number(editData.amount) <= 0) {
      toast.error("Informe um valor válido.");
      return;
    }

    setIsSubmitting(true);
    toast.dismiss();

    try {
      const isDebit = editData.type === "debit";
      const payload = {
        title: editData.title.trim(),
        description: editData.description?.trim() || null,
        amount: Number(editData.amount),
        type: editData.type,
        bank_user_id: editData.bank_user_id || null,
        category_id: editData.category_id || null,
        total_installments: isDebit
          ? 1
          : Math.max(
              Number(editData.total_installments) || 1,
              Number(item.current_installment) || 1,
            ),
        is_recurring: isDebit ? 0 : item.is_recurring ? 1 : 0,
        status: editData.status,
        paid_date:
          editData.status === "paid"
            ? editData.paid_date || toISODate()
            : null,
      };

      await axios.put(route("transacoes.update", realId), payload);
      toast.success("Transação atualizada com sucesso.");
      setIsEditing(false);
      if (onUpdated) onUpdated();
    } catch (error) {
      console.error(error);
      toast.error(errorMessage(error, "Erro ao atualizar transação."));
    } finally {
      setIsSubmitting(false);
    }
  }, [item, editData, isSubmitting, onUpdated]);

  if (!item) return null;

  const {
    id,
    transacao_id,
    title,
    description,
    amount,
    type,
    status,
    created_at,
    paid_date,
    total_installments,
    current_installment,
    display_installment,
    is_recurring,
    bank_name,
    category_name,
    category_icon,
    category_color,
  } = item;

  const realTransacaoId = transacao_id || id;
  const totalInstallmentsNumber = Math.max(Number(total_installments || 1), 1);
  const rawAmountNumber = Number(amount || 0) || 0;
  const installmentAmount = item.installment_amount ?? (
    totalInstallmentsNumber > 1
      ? rawAmountNumber / totalInstallmentsNumber
      : rawAmountNumber
  );
  const hasInstallments = totalInstallmentsNumber > 1;
  const statusLabel =
    status === "paid"
      ? "Pago"
      : status === "overdue"
      ? "Vencido"
      : "Em aberto";
  const typeLabel =
    type === "credit" ? "Crédito" : type === "debit" ? "Débito" : "-";
  const effectiveInstallmentNumber =
    total_installments && total_installments > 1
      ? display_installment || current_installment || 1
      : null;

  const canEdit = !!realTransacaoId;

  const headerActions = canEdit ? (
    isEditing ? (
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={handleCancelEdit}
          disabled={isSubmitting}
          title="Cancelar edição"
          aria-label="Cancelar edição"
          className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-content-secondary border border-line hover:bg-surface-sunken transition-colors disabled:opacity-50"
        >
          <RotateCcw className="w-3 h-3 flex-shrink-0" />
          <span className="hidden sm:inline">Cancelar</span>
        </button>
        <button
          type="button"
          onClick={handleSave}
          disabled={isSubmitting}
          title="Salvar alterações"
          aria-label="Salvar alterações"
          className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold bg-theme-accent text-white hover:opacity-90 transition-opacity disabled:opacity-60 shadow-sm"
        >
          {isSubmitting ? (
            <Loader2 className="w-3 h-3 animate-spin flex-shrink-0" />
          ) : (
            <Check className="w-3 h-3 flex-shrink-0" />
          )}
          <span className="hidden sm:inline">
            {isSubmitting ? "Salvando…" : "Salvar"}
          </span>
        </button>
      </div>
    ) : (
      <div className="flex items-center gap-1">
      <button
        type="button"
        onClick={() => setIsConfirmingDelete(true)}
        title="Remover transação"
        aria-label="Remover transação"
        className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-content-secondary border border-line hover:text-danger-strong hover:border-danger/30 hover:bg-danger-soft transition-colors"
      >
        <Trash2 className="w-3 h-3 flex-shrink-0" />
      </button>
      <button
        type="button"
        onClick={handleStartEdit}
        title="Editar transação"
        aria-label="Editar transação"
        className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-content-secondary border border-line hover:bg-surface-sunken transition-colors"
      >
        <Pencil className="w-3 h-3 flex-shrink-0" />
      </button>
      </div>
    )
  ) : null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      maxWidth="lg"
      title="Detalhes da transação"
      headerActions={headerActions}
    >
      {isEditing ? (
        <div className="space-y-4 pt-1">
          <FloatLabelField
            id="fdt_title"
            label="Título"
            isRequired
            value={editData.title || ""}
            onChange={(e) => handleFieldChange("title", e.target.value)}
            inputProps={{ maxLength: 120 }}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FloatLabelField
              id="fdt_amount"
              label="Valor (R$)"
              isRequired
              type="number"
              value={editData.amount || ""}
              onChange={(e) => handleFieldChange("amount", e.target.value)}
              inputProps={{ min: "0.01", step: "0.01", inputMode: "decimal" }}
            />

            <div className="relative px-3">
              {/* <span className="pointer-events-none absolute left-3 top-1.5 select-none text-[11px] font-medium text-content-muted">
                Tipo
              </span> */}
              <div className="flex gap-2">
                {["debit", "credit"].map((t) => (
                  <label
                    key={t}
                    className={`flex-1 flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium cursor-pointer transition-colors ${
                      editData.type === t
                        ? "border-theme-accent bg-theme-accent/10 text-theme-accent"
                        : "border-line text-content-secondary hover:bg-surface-sunken"
                    }`}
                  >
                    <input
                      type="radio"
                      name="fdt_type"
                      value={t}
                      checked={editData.type === t}
                      onChange={() => handleFieldChange("type", t)}
                      className="sr-only"
                    />
                    {t === "debit" ? "Débito" : "Crédito"}
                  </label>
                ))}
              </div>
            </div>
          </div>

          {editData.type === "credit" && !is_recurring && (
            <FloatLabelField
              id="fdt_installments"
              label="Total de parcelas"
              type="number"
              value={editData.total_installments || "1"}
              onChange={(e) =>
                handleFieldChange("total_installments", e.target.value)
              }
              // helperText={
              //   current_installment && Number(current_installment) > 1
              //     ? `Parcela atual: ${current_installment} de ${
              //         editData.total_installments || total_installments
              //       }`
              //     : "Altere o total caso tenha negociado um novo número de parcelas"
              // }
              inputProps={{
                min: String(Math.max(Number(current_installment) || 1, 1)),
                max: "360",
                step: "1",
                inputMode: "numeric",
              }}
            />
          )}

          <FloatLabelField
            id="fdt_desc"
            as="textarea"
            label="Descrição"
            value={editData.description || ""}
            onChange={(e) => handleFieldChange("description", e.target.value)}
            inputProps={{ maxLength: 250 }}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FloatLabelSelect
              id="fdt_category"
              label="Categoria"
              value={editData.category_id || ""}
              onChange={(e) => handleFieldChange("category_id", e.target.value)}
            >
              <option value="">Sem categoria</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </FloatLabelSelect>

            <FloatLabelSelect
              id="fdt_bank"
              label="Cartão"
              value={editData.bank_user_id || ""}
              onChange={(e) =>
                handleFieldChange("bank_user_id", e.target.value)
              }
            >
              <option value="">Sem cartão</option>
              {bankAccounts.map((acc) => (
                <option key={acc.id} value={acc.id}>
                  {acc.name}
                </option>
              ))}
            </FloatLabelSelect>
          </div>

          <div className="flex items-center justify-between rounded-lg border border-line bg-surface-sunken px-4 py-3">
            <span className="text-sm font-medium text-content-secondary">
              Marcar como pago
            </span>
            <button
              type="button"
              onClick={() =>
                handleFieldChange(
                  "status",
                  editData.status === "paid" ? "unpaid" : "paid"
                )
              }
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition focus:outline-none focus:ring-2 focus:ring-success/30 focus:ring-offset-2 ${
                editData.status === "paid"
                  ? "bg-success"
                  : "bg-line-strong"
              }`}
            >
              <span
                className={`inline-block h-5 w-5 transform rounded-full bg-surface-raised shadow transition ${
                  editData.status === "paid" ? "translate-x-5" : "translate-x-1"
                }`}
              />
            </button>
          </div>

          {editData.status === "paid" && (
            <FloatLabelField
              id="fdt_paid_date"
              label="Data de pagamento"
              type="date"
              value={editData.paid_date || ""}
              onChange={(e) => handleFieldChange("paid_date", e.target.value)}
            />
          )}

          <div className="flex gap-2 pt-2 sm:hidden">
            <button
              type="button"
              onClick={handleCancelEdit}
              disabled={isSubmitting}
              className="flex-1 rounded-lg border border-line py-2.5 text-sm font-medium text-content-secondary hover:bg-surface-sunken transition-colors disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={isSubmitting}
              className="flex-1 rounded-lg bg-theme-accent py-2.5 text-sm font-semibold text-white hover:opacity-90 transition-opacity disabled:opacity-60 shadow-sm flex items-center justify-center gap-2"
            >
              {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
              {isSubmitting ? "Salvando…" : "Salvar alterações"}
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-2 sm:space-y-3 md:space-y-4 text-base sm:text-lg text-content-primary">
          <div>
            <p className="text-xs sm:text-sm font-medium text-content-secondary">
              Título
            </p>
            <p className="mt-0.5 sm:mt-1 text-base sm:text-lg md:text-xl font-semibold text-content-primary leading-tight">
              {title}
            </p>
            {description && (
              <p className="mt-0.5 sm:mt-1 text-xs sm:text-sm md:text-base text-content-secondary">
                {description}
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-1.5 sm:gap-2 md:gap-3">
            <div className="space-y-0.5">
              <p className="text-xs sm:text-sm font-medium text-content-secondary">
                Valor total
              </p>
              <p className="text-sm sm:text-base md:text-lg font-semibold themed-amount">
                {formatCurrency(rawAmountNumber)}
              </p>
            </div>

            <div className="space-y-0.5">
              <p className="text-xs sm:text-sm font-medium text-content-secondary">
                Valor do mês
              </p>
              <p className="text-sm sm:text-base md:text-lg font-semibold themed-amount">
                {formatCurrency(installmentAmount)}
              </p>
            </div>

            <div className="space-y-0.5">
              <p className="text-xs sm:text-sm font-medium text-content-secondary">
                Tipo
              </p>
              <p className="text-xs sm:text-sm md:text-base">{typeLabel}</p>
            </div>

            <div className="space-y-0.5">
              <p className="text-xs sm:text-sm font-medium text-content-secondary">
                Status
              </p>
              <p className="text-xs sm:text-sm md:text-base">{statusLabel}</p>
            </div>

            <div className="space-y-0.5">
              <p className="text-xs sm:text-sm font-medium text-content-secondary">
                Cartão
              </p>
              <p className="text-xs sm:text-sm md:text-base truncate">
                {bank_name || "-"}
              </p>
            </div>

            <div className="space-y-0.5">
              <p className="text-xs sm:text-sm font-medium text-content-secondary">
                Categoria
              </p>
              {category_name ? (
                <CategoryBadge
                  name={category_name}
                  icon={category_icon}
                  color={category_color}
                  size="md"
                />
              ) : (
                <p className="text-xs sm:text-sm md:text-base truncate">-</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-1.5 sm:gap-2 md:gap-3">
            <div className="space-y-0.5">
              <p className="text-xs sm:text-sm font-medium text-content-secondary">
                Data da compra
              </p>
              <p className="text-xs sm:text-sm md:text-base">
                {formatFullDate(created_at)}
              </p>
            </div>

            <div className="space-y-0.5">
              <p className="text-xs sm:text-sm font-medium text-content-secondary">
                Data de pagamento
              </p>
              <p className="text-xs sm:text-sm md:text-base">
                {formatFullDate(paid_date)}
              </p>
            </div>
          </div>

          <div className="space-y-0.5">
            <p className="text-xs sm:text-sm font-medium text-content-secondary">
              Parcelamento / recorrência
            </p>
            {is_recurring ? (
              <p className="text-xs sm:text-sm md:text-base">
                Transação recorrente.
              </p>
            ) : hasInstallments ? (
              <>
                <p className="text-xs sm:text-sm md:text-base">
                  {`Valor por parcela: ${formatCurrency(installmentAmount)}`}
                </p>
                <p className="text-xs md:text-sm text-content-secondary mt-0.5">
                  {effectiveInstallmentNumber && (
                    <span className="mr-3">
                      Parcelas:{" "}
                      <span className="font-semibold">
                        {effectiveInstallmentNumber}/{totalInstallmentsNumber}
                      </span>
                    </span>
                  )}
                </p>
              </>
            ) : (
              <p className="text-xs sm:text-sm md:text-base">Transação única.</p>
            )}
          </div>

          {isConfirmingDelete && (
            <div
              role="alertdialog"
              aria-labelledby="fdt_delete_title"
              className="rounded-xl border border-danger/30 bg-danger-soft p-3 sm:p-4"
            >
              <p id="fdt_delete_title" className="text-sm font-semibold text-danger-strong">
                Remover esta transação?
              </p>
              <p className="mt-1 text-xs sm:text-sm text-danger-strong">
                {hasInstallments
                  ? `A compra inteira sai das faturas, com as ${totalInstallmentsNumber} parcelas.`
                  : "Ela sai das faturas e dos relatórios."}{" "}
                Dá para desfazer logo depois.
              </p>
              <div className="mt-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsConfirmingDelete(false)}
                  disabled={isDeleting}
                  className="rounded-lg px-3 py-1.5 text-sm font-medium text-content-secondary hover:bg-surface-raised disabled:opacity-50"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={isDeleting}
                  autoFocus
                  className="inline-flex items-center gap-1.5 rounded-lg bg-danger px-3 py-1.5 text-sm font-semibold text-white hover:bg-danger disabled:opacity-60"
                >
                  {isDeleting && <Loader2 className="w-4 h-4 animate-spin" />}
                  {isDeleting ? "Removendo…" : "Remover"}
                </button>
              </div>
            </div>
          )}

          {realTransacaoId && (
            <div className="pt-2 sm:pt-3 border-t border-line">
              <AnexoSection transacaoId={realTransacaoId} />
            </div>
          )}
        </div>
      )}
    </Modal>
  );
}
