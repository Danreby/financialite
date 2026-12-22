import React from 'react'
import { formatCurrencyBRL } from '@/Lib/formatters'

const TYPE_CONFIG = {
  salary:     { icon: '💼', gradient: 'from-blue-500 to-indigo-600' },
  freelance:  { icon: '💻', gradient: 'from-violet-500 to-purple-600' },
  investment: { icon: '📈', gradient: 'from-emerald-500 to-teal-600' },
  rental:     { icon: '🏠', gradient: 'from-amber-500 to-orange-600' },
  benefit:    { icon: '🎁', gradient: 'from-pink-500 to-rose-600' },
  pix:        { icon: '⚡', gradient: 'from-teal-500 to-cyan-600' },
  other:      { icon: '💰', gradient: 'from-gray-500 to-slate-600' },
}

function AutoDepositToggle({ checked, onChange }) {
  return (
    <label
      className="flex items-center gap-1.5 cursor-pointer select-none"
      onClick={(e) => e.stopPropagation()}
    >
      <span className="text-xs text-content-muted">
        Depositar automaticamente
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-5 w-9 flex-shrink-0 items-center rounded-full transition-colors ${
          checked ? '' : 'bg-line-strong'
        }`}
        style={checked ? { backgroundColor: 'var(--theme-accent)' } : undefined}
      >
        <span
          className={`absolute inline-block h-3.5 w-3.5 transform rounded-full bg-surface-raised shadow transition-transform ${
            checked ? 'translate-x-[18px]' : 'translate-x-[3px]'
          }`}
        />
      </button>
    </label>
  )
}

export default function IncomeCard({ income, onEdit, onToggle, onToggleAutoDeposit, onDelete }) {
  const config = TYPE_CONFIG[income.type] || TYPE_CONFIG.other
  const isRecurring = income.is_recurring !== false

  return (
    <div
      className={`group relative rounded-xl border transition-all duration-200 ${
        income.is_active
          ? 'border-line bg-surface-raised shadow-sm hover:shadow-md'
          : 'border-line bg-surface-sunken opacity-60'
      }`}
    >
      <div className="flex items-start gap-3 p-3 sm:p-4">
        {/* Ícone */}
        <div className={`flex h-10 w-10 sm:h-11 sm:w-11 flex-shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${config.gradient} text-xl sm:text-2xl shadow-sm`}>
          {config.icon}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h4 className="text-sm font-semibold text-content-primary truncate">
              {income.title}
            </h4>
            {!income.is_active && (
              <span className="rounded-full bg-surface-sunken px-2 py-0.5 text-xs font-semibold text-content-muted">
                Inativa
              </span>
            )}
            {income.is_recurring === false && (
              <span className="rounded-full bg-info-soft px-2 py-0.5 text-xs font-semibold text-info-strong">
                Avulsa
              </span>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1">
            <span className="text-xs text-content-muted">
              {income.type_label}
            </span>
            {income.is_recurring !== false && (
              <span className="text-xs text-content-muted">
                📅 {income.payment_day_label}
              </span>
            )}
            {income.is_recurring === false && income.received_at && (
              <span className="text-xs text-content-muted">
                📅 {new Date(income.received_at).toLocaleDateString('pt-BR')}
              </span>
            )}
            {income.bank_name && (
              <span className="text-xs text-content-muted">
                🏦 {income.bank_name}
              </span>
            )}
          </div>
          {income.description && (
            <p className="mt-1 text-xs text-content-muted truncate">
              {income.description}
            </p>
          )}
        </div>

        {/* Valor */}
        <div className="flex flex-col items-end gap-1 flex-shrink-0">
          <span className="text-sm sm:text-base font-bold text-success-strong">
            {formatCurrencyBRL(income.amount)}
          </span>
        </div>
      </div>

      {isRecurring && (
        <div className="flex items-center justify-end border-t border-line px-3 py-1.5">
          <AutoDepositToggle
            checked={income.auto_deposit !== false}
            onChange={() => onToggleAutoDeposit?.(income)}
          />
        </div>
      )}

      {/* Ações */}
      <div className="flex items-center justify-end gap-1 border-t border-line px-3 py-1.5">
        <button
          type="button"
          onClick={() => onToggle?.(income)}
          className="rounded-lg px-2.5 py-1 text-xs font-medium text-content-muted hover:bg-surface-sunken hover:text-content-secondary transition"
        >
          {income.is_active ? 'Desativar' : 'Ativar'}
        </button>
        <button
          type="button"
          onClick={() => onEdit?.(income)}
          className="rounded-lg px-2.5 py-1 text-xs font-medium text-info-strong hover:bg-info-soft transition"
        >
          Editar
        </button>
        <button
          type="button"
          onClick={() => onDelete?.(income)}
          className="rounded-lg px-2.5 py-1 text-xs font-medium text-danger-strong hover:bg-danger-soft transition"
        >
          Remover
        </button>
      </div>
    </div>
  )
}
