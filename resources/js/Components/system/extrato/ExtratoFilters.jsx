import { Button, Field, Input, Select } from '@/Components/ui'

export default function ExtratoFilters({ filters, onChange, onClear, canClear, bankAccounts = [], categories = [] }) {
  const bind = (key) => ({ value: filters[key], onChange: (event) => onChange({ [key]: event.target.value }) })

  return (
    <div className="grid grid-cols-2 items-end gap-3 lg:grid-cols-3 xl:grid-cols-[1fr_1fr_1fr_1.2fr_1.2fr_auto]">
      <Field label="De"><Input type="date" max={filters.endDate} {...bind('startDate')} /></Field>
      <Field label="Até"><Input type="date" min={filters.startDate} {...bind('endDate')} /></Field>
      <Field label="Tipo" className="col-span-2 sm:col-span-1">
        <Select {...bind('type')}>
          <option value="">Todos</option>
          <option value="debit">Débito</option>
          <option value="credit">Crédito</option>
        </Select>
      </Field>
      <Field label="Cartão" className="col-span-2 sm:col-span-1">
        <Select {...bind('bankUserId')}>
          <option value="">Todos</option>
          {bankAccounts.map((account) => <option key={account.id} value={account.id}>{account.name}</option>)}
        </Select>
      </Field>
      <Field label="Categoria" className="col-span-2 sm:col-span-1">
        <Select {...bind('categoryId')}>
          <option value="">Todas</option>
          {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
        </Select>
      </Field>
      <Button variant="ghost" className="col-span-2 sm:col-span-1" onClick={onClear} disabled={!canClear}>Limpar filtros</Button>
    </div>
  )
}
