import FaturaMonthDropdownGrid from '@/Components/system/fatura/FaturaMonthDropdownGrid'
import { Select } from '@/Components/ui'

export default function FaturaFiltersBar({ bankAccounts = [], categories = [], filters, onFilterChange, months = [], monthValue, onMonthChange }) {
  return (
    <div className="grid grid-cols-1 gap-2 sm:flex sm:flex-wrap sm:items-center">
      <Select
        aria-label="Filtrar por cartão"
        value={filters.bank_user_id}
        onChange={(event) => onFilterChange('bank_user_id', event.target.value)}
        className="sm:min-w-[230px]"
      >
        <option value="">Todos os cartões</option>
        {bankAccounts.map((account) => (
          <option key={account.id} value={account.id}>
            {account.name}
            {account.due_day ? ` (vence dia ${account.due_day})` : ''}
          </option>
        ))}
      </Select>

      <Select
        aria-label="Filtrar por categoria"
        value={filters.category_id}
        onChange={(event) => onFilterChange('category_id', event.target.value)}
        className="sm:min-w-[210px]"
      >
        <option value="">Todas as categorias</option>
        {categories.map((category) => (
          <option key={category.id} value={category.id}>{category.name}</option>
        ))}
      </Select>

      {months.length > 0 && <FaturaMonthDropdownGrid months={months} value={monthValue} onChange={onMonthChange} />}
    </div>
  )
}
