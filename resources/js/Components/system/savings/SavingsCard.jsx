import React from 'react'
import { formatCurrencyBRL } from '@/Lib/formatters'

export default function SavingsCard({ goal, onEdit, onDelete, onDeposit, onWithdraw }) {
  const progress = goal.progress || 0
  const isCompleted = goal.is_completed

  return (
    <div
      className={`group relative rounded-xl border transition-all duration-200 ${
        isCompleted
          ? 'border-success/30 bg-success-soft'
          : goal.is_active
            ? 'border-line bg-surface-raised shadow-sm hover:shadow-md'
            : 'border-line bg-surface-sunken opacity-60'
      }`}
    >
      <div className="flex items-start gap-3 p-3 sm:p-4">
        <div className="flex h-10 w-10 sm:h-11 sm:w-11 flex-shrink-0 items-center justify-center rounded-xl text-xl sm:text-2xl shadow-sm"
          style={{ backgroundColor: goal.color || 'var(--theme-accent, #6366f1)' }}>
          {goal.icon || '💰'}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h4 className="text-sm font-semibold text-content-primary truncate">
              {goal.title}
            </h4>
            {isCompleted && (
              <span className="rounded-full px-2 py-0.5 text-xs font-semibold"
                style={{ backgroundColor: 'rgba(34, 197, 94, 0.25)', color: '#16a34a' }}>
                ✅ Concluída
              </span>
            )}
          </div>

          {goal.description && (
            <p className="mt-0.5 text-xs text-content-muted truncate">
              {goal.description}
            </p>
          )}

          <div className="mt-2">
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="text-content-muted">
                {formatCurrencyBRL(goal.current_amount)} de {formatCurrencyBRL(goal.target_amount)}
              </span>
              <span className="font-semibold" style={{ color: 'var(--theme-accentText)' }}>
                {progress}%
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-surface-sunken overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500 ease-out"
                style={{
                  width: `${progress}%`,
                  backgroundColor: isCompleted ? '#22c55e' : (goal.color || 'var(--theme-accent, #f43f5e)'),
                }}
              />
            </div>
            <p className="text-xs text-content-muted mt-1">
              Faltam {formatCurrencyBRL(goal.remaining || 0)}
            </p>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-end gap-1 border-t border-line px-3 py-1.5 flex-wrap">
        {!isCompleted && (
          <>
            <button
              type="button"
              onClick={() => onDeposit?.(goal)}
              className="rounded-lg px-2.5 py-1 text-xs font-medium text-success-strong hover:bg-success-soft transition"
            >
              + Depositar
            </button>
            {Number(goal.current_amount) > 0 && (
              <button
                type="button"
                onClick={() => onWithdraw?.(goal)}
                className="rounded-lg px-2.5 py-1 text-xs font-medium text-warning-strong hover:bg-warning-soft transition"
              >
                - Retirar
              </button>
            )}
          </>
        )}
        <button
          type="button"
          onClick={() => onEdit?.(goal)}
          className="rounded-lg px-2.5 py-1 text-xs font-medium text-info-strong hover:bg-info-soft transition"
        >
          Editar
        </button>
        <button
          type="button"
          onClick={() => onDelete?.(goal)}
          className="rounded-lg px-2.5 py-1 text-xs font-medium text-danger-strong hover:bg-danger-soft transition"
        >
          Remover
        </button>
      </div>
    </div>
  )
}
