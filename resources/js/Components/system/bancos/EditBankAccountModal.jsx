import React, { useState } from 'react';
import Modal from '@/Components/common/Modal';
import PrimaryButton from '@/Components/common/buttons/PrimaryButton';
import { useCurrencyInput } from '@/Hooks/useCurrencyInput';

const formatCurrency = (value) =>
  new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value ?? 0);

export default function EditBankAccountModal({ isOpen, onClose, account, onSuccess, saving: externalSaving }) {
  const { displayValue: balance, numericValue: balanceNumeric, handleChange: handleBalanceChange, setFromNumeric: setBalanceFromNumeric } = useCurrencyInput('');
  const [internalSaving, setInternalSaving] = useState(false);
  const [errors, setErrors] = useState({});

  const saving = externalSaving || internalSaving;

  React.useEffect(() => {
    if (account && isOpen) {
      setBalanceFromNumeric(account.balance != null ? parseFloat(account.balance) : 0);
      setErrors({});
    }
  }, [account, isOpen]);

  const handleClose = () => {
    if (saving) return;
    setErrors({});
    onClose?.();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!account || saving) return;

    setInternalSaving(true);
    setErrors({});

    try {
      const { bankAccountService } = await import('@/Services/bankService');
      const data = await bankAccountService.update(account.id, {
        balance: balanceNumeric,
      });

      onSuccess?.(data);
      onClose?.();
    } catch (error) {
      const serverErrors = error.response?.data?.errors;
      if (serverErrors) {
        setErrors(serverErrors);
      } else {
        setErrors({ general: 'Não foi possível atualizar a conta.' });
      }
    } finally {
      setInternalSaving(false);
    }
  };

  if (!account) return null;

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Editar Conta Bancária" maxWidth="md">
      <form onSubmit={handleSubmit} className="space-y-4 p-1">
        <div className="flex items-center gap-3 p-3 rounded-xl bg-surface-sunken border border-line">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-theme-accent/10 dark:bg-theme-accent/20 flex-shrink-0">
            <span className="text-lg">🏦</span>
          </div>
          <div>
            <p className="text-sm font-semibold text-content-primary">
              {account.bank?.name || account.name || `Conta #${account.id}`}
            </p>
            <p className="text-xs text-content-muted">
              Saldo atual: {formatCurrency(account.balance)}
            </p>
          </div>
        </div>

        <div>
          <label htmlFor="edit_balance" className="block text-sm font-medium text-content-secondary mb-1">
            Novo Saldo
          </label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-content-muted pointer-events-none">R$</span>
            <input
              id="edit_balance"
              type="text"
              inputMode="decimal"
              value={balance}
              onChange={handleBalanceChange}
              placeholder="0,00"
              className="w-full rounded-xl border border-line bg-surface-sunken pl-10 pr-4 py-2.5 text-sm text-content-primary placeholder-content-muted transition-colors focus:border-theme-accent focus:outline-none focus:ring-1 focus:ring-theme-accent"
              autoFocus
            />
          </div>
          {errors.balance && (
            <p className="mt-1 text-xs text-danger-strong">{Array.isArray(errors.balance) ? errors.balance[0] : errors.balance}</p>
          )}
        </div>

        {errors.general && (
          <p className="text-xs text-danger-strong text-center">{errors.general}</p>
        )}

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={handleClose}
            disabled={saving}
            className="rounded-xl px-4 py-2 text-sm font-medium text-content-secondary hover:text-content-primary transition-colors"
          >
            Cancelar
          </button>
          <PrimaryButton type="submit" disabled={saving} className="rounded-xl px-5 py-2 text-sm font-medium">
            {saving ? 'Salvando...' : 'Atualizar Saldo'}
          </PrimaryButton>
        </div>
      </form>
    </Modal>
  );
}
