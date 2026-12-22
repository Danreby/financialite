import React, { useMemo } from 'react'

export default function ExtratoFilters({
  startDate,
  endDate,
  bankUserId,
  categoryId,
  type,
  onStartDateChange,
  onEndDateChange,
  onBankChange,
  onCategoryChange,
  onTypeChange,
  onClear,
  bankAccounts = [],
  categories = [],
}) {
  const activeFiltersCount = useMemo(() => {
    let count = 0
    if (bankUserId) count++
    if (categoryId) count++
    if (type) count++
    return count
  }, [bankUserId, categoryId, type])

  return (
    <div className="rounded-xl border border-line bg-surface-raised p-3 sm:p-4 shadow-sm">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <h3 className="text-xs sm:text-sm font-semibold text-content-primary">
            Filtros
          </h3>
          {activeFiltersCount > 0 && (
            <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-theme-accent px-1.5 text-xs font-semibold text-white">
              {activeFiltersCount}
            </span>
          )}
        </div>
        
        {activeFiltersCount > 0 && (
          <button
            type="button"
            onClick={onClear}
            className="text-xs text-content-muted hover:text-content-secondary underline"
          >
            Limpar tudo
          </button>
        )}
      </div>

      <div className="flex flex-wrap items-end gap-3">
        <div className="flex flex-col gap-1.5 min-w-[140px] flex-1 sm:flex-none">
          <label
            htmlFor="filter-start-date"
            className="text-xs font-semibold text-content-secondary"
          >
            📅 Data início
          </label>
          <input
            id="filter-start-date"
            type="date"
            value={startDate}
            onChange={(e) => onStartDateChange(e.target.value)}
            className="w-full rounded-lg border border-line bg-surface-raised px-2.5 py-1.5 text-xs sm:text-sm shadow-sm themed-focus text-content-primary"
            aria-label="Data de início do período"
          />
        </div>

        <div className="flex flex-col gap-1.5 min-w-[140px] flex-1 sm:flex-none">
          <label
            htmlFor="filter-end-date"
            className="text-xs font-semibold text-content-secondary"
          >
            📅 Data fim
          </label>
          <input
            id="filter-end-date"
            type="date"
            value={endDate}
            onChange={(e) => onEndDateChange(e.target.value)}
            className="w-full rounded-lg border border-line bg-surface-raised px-2.5 py-1.5 text-xs sm:text-sm shadow-sm themed-focus text-content-primary"
            aria-label="Data final do período"
          />
        </div>

        <div className="flex flex-col gap-1.5 min-w-[120px] flex-1 sm:flex-none">
          <label
            htmlFor="filter-type"
            className="text-xs font-semibold text-content-secondary"
          >
            💳 Tipo
          </label>
          <select
            id="filter-type"
            value={type}
            onChange={(e) => onTypeChange(e.target.value)}
            className="w-full rounded-lg border border-line bg-surface-raised px-2.5 py-1.5 text-xs sm:text-sm shadow-sm themed-focus text-content-primary"
            aria-label="Tipo de transação"
          >
            <option value="">Todos</option>
            <option value="debit">Débito</option>
            <option value="credit">Crédito</option>
          </select>
        </div>

        <div className="flex flex-col gap-1.5 min-w-[150px] flex-1 sm:flex-none">
          <label
            htmlFor="filter-bank"
            className="text-xs font-semibold text-content-secondary"
          >
            💳 Cartão
          </label>
          <select
            id="filter-bank"
            value={bankUserId}
            onChange={(e) => onBankChange(e.target.value)}
            className="w-full rounded-lg border border-line bg-surface-raised px-2.5 py-1.5 text-xs sm:text-sm shadow-sm themed-focus text-content-primary"
            aria-label="Filtrar por cartão"
          >
            <option value="">Todos</option>
            {bankAccounts.map((ba) => (
              <option key={ba.id} value={ba.id}>
                {ba.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1.5 min-w-[150px] flex-1 sm:flex-none">
          <label
            htmlFor="filter-category"
            className="text-xs font-semibold text-content-secondary"
          >
            📂 Categoria
          </label>
          <select
            id="filter-category"
            value={categoryId}
            onChange={(e) => onCategoryChange(e.target.value)}
            className="w-full rounded-lg border border-line bg-surface-raised px-2.5 py-1.5 text-xs sm:text-sm shadow-sm themed-focus text-content-primary"
            aria-label="Filtrar por categoria"
          >
            <option value="">Todas</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.icon && `${cat.icon} `}{cat.name}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  )
}