import React, { useMemo } from 'react'
import { formatCurrencyBRL } from '@/Lib/formatters'
import { getIconEmoji } from '@/Utils/categoryIcons'

export default function ExtratoCategoryBreakdown({ transactions = [] }) {
  const breakdown = useMemo(() => {
    const flat = transactions.flatMap((group) => group.transactions || [])
    if (flat.length === 0) return []

    const map = {}

    for (const tx of flat) {
      const catName = tx.category_name || 'Sem categoria'
      const catIcon = getIconEmoji(tx.category_icon) || '📁'
      const catColor = tx.category_color || '#6b7280'
      const value = tx.type === 'credit'
        ? (tx.installment_amount ?? tx.amount)
        : tx.amount

      if (!map[catName]) {
        map[catName] = { name: catName, icon: catIcon, color: catColor, total: 0, count: 0 }
      }
      map[catName].total += Number(value) || 0
      map[catName].count += 1
    }

    const items = Object.values(map).sort((a, b) => b.total - a.total)
    const maxTotal = items[0]?.total || 1

    return items.map((item) => ({
      ...item,
      percentage: (item.total / maxTotal) * 100,
    }))
  }, [transactions])

  if (breakdown.length === 0) return null

  const totalAll = breakdown.reduce((s, i) => s + i.total, 0)

  return (
    <div className="p-3 sm:p-4 surface-card relative overflow-hidden">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-xs sm:text-sm font-semibold text-content-primary">
          Gastos por categoria
        </h3>
        <span className="text-xs text-content-muted">
          {breakdown.length} {breakdown.length === 1 ? 'categoria' : 'categorias'}
        </span>
      </div>

      <div className="space-y-2.5 max-h-[320px] overflow-y-auto scrollbar-custom pr-1">
        {breakdown.map((item) => {
          const pct = totalAll > 0 ? ((item.total / totalAll) * 100).toFixed(1) : '0.0'
          return (
            <div key={item.name} className="group">
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-sm flex-shrink-0">{item.icon}</span>
                  <span className="text-xs font-medium text-content-primary truncate">
                    {item.name}
                  </span>
                  <span className="text-xs text-content-muted flex-shrink-0">
                    {item.count}x
                  </span>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0 ml-2">
                  <span className="text-xs text-content-muted">
                    {pct}%
                  </span>
                  <span className="text-xs sm:text-sm font-semibold text-content-primary">
                    {formatCurrencyBRL(item.total)}
                  </span>
                </div>
              </div>
              <div className="h-2 rounded-full bg-surface-sunken overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500 ease-out"
                  style={{
                    width: `${item.percentage}%`,
                    backgroundColor: item.color,
                    opacity: 0.85,
                  }}
                />
              </div>
            </div>
          )
        })}
      </div>

      <div className="mt-3 pt-3 border-t border-line flex items-center justify-between">
        <span className="text-xs font-medium text-content-secondary">
          Total geral
        </span>
        <span className="text-sm sm:text-base font-bold text-content-primary">
          {formatCurrencyBRL(totalAll)}
        </span>
      </div>
    </div>
  )
}
