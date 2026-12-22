import React from 'react'

export default function ExtratoTransactionsHeader({ count = 0 }) {
  return (
    <div className="flex items-center justify-between border-b border-line px-4 py-3">
      <div className="flex items-center gap-2">
        <h2 className="text-sm font-semibold text-content-primary">
          Movimentações
        </h2>
        {count > 0 && (
          <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-surface-sunken px-1.5 text-xs font-semibold text-content-secondary">
            {count}
          </span>
        )}
      </div>
      
      <span className="text-xs text-content-muted">
        {count === 0
          ? 'Nenhuma transação'
          : `${count} ${count === 1 ? 'transação' : 'transações'}`}
      </span>
    </div>
  )
}
