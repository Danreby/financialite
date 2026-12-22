import { Button, Field, SearchInput, Select } from '@/Components/ui'

export default function ReportFilters({ filters, onChange, onClear, activeCount, years = [], bankAccounts = [], categories = [] }) {
  const select = (key) => ({ value: filters[key], onChange: (event) => onChange(key, event.target.value) })

  return (
    <section aria-label="Filtros do relatório" className="surface-card grid grid-cols-1 items-end gap-3 p-4 sm:grid-cols-2 sm:p-5 lg:grid-cols-[1fr_1fr_.7fr_1.3fr_auto]">
      <Field label="Cartão">
        <Select {...select('bank_user_id')}>
          <option value="">Todos os cartões</option>
          {bankAccounts.map((account) => <option key={account.id} value={account.id}>{account.name}</option>)}
        </Select>
      </Field>
      <Field label="Categoria">
        <Select {...select('category_id')}>
          <option value="">Todas as categorias</option>
          {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
        </Select>
      </Field>
      <Field label="Ano">
        <Select {...select('year')}>
          <option value="">Todos</option>
          {years.map((year) => <option key={year} value={year}>{year}</option>)}
        </Select>
      </Field>
      <Field label="Título">
        <SearchInput placeholder="Buscar pelo título" maxLength={255} value={filters.search} onChange={(event) => onChange('search', event.target.value)} />
      </Field>
      <Button variant="ghost" onClick={onClear} disabled={activeCount === 0}>Limpar filtros</Button>
    </section>
  )
}
