import { useState } from 'react'
import { ArrowDown, ArrowUp, SlidersHorizontal } from 'lucide-react'
import { Button, Field, SearchInput, SegmentedControl, Select } from '@/Components/ui'

const TYPES = [
  { value: '', label: 'Todos' },
  { value: 'credit', label: 'Crédito' },
  { value: 'debit', label: 'Débito' },
]

const ORDERS = [
  { value: 'created', label: 'Data' },
  { value: 'amount', label: 'Valor' },
  { value: 'title', label: 'Nome' },
]

/**
 * Busca sempre à vista; os demais filtros ficam abertos a partir de `lg` e
 * recolhidos atrás de "Filtros" nas telas menores.
 */
export default function TransactionFilters({ filters, onChange, onClear, activeCount = 0, months = [], bankAccounts = [], categories = [] }) {
  const [open, setOpen] = useState(false)
  const [orderBy, direction = 'desc'] = filters.order.split('_')
  const descending = direction === 'desc'
  const select = (key) => ({ value: filters[key], onChange: (event) => onChange(key, event.target.value) })

  return (
    <div className="mb-5 space-y-3">
      <div className="flex gap-2">
        <div className="min-w-0 flex-1">
          <SearchInput
            aria-label="Buscar transação pelo título"
            placeholder="Buscar pelo título"
            maxLength={255}
            value={filters.search}
            onChange={(event) => onChange('search', event.target.value)}
          />
        </div>
        <Button
          variant="secondary"
          icon={SlidersHorizontal}
          className="lg:hidden"
          aria-expanded={open}
          aria-controls="filtros-transacoes"
          onClick={() => setOpen((value) => !value)}
        >
          Filtros{activeCount > 0 ? ` (${activeCount})` : ''}
        </Button>
      </div>

      <div id="filtros-transacoes" className={`${open ? 'block' : 'hidden'} space-y-3 lg:block`}>
        <div className="grid grid-cols-1 items-end gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          <Field label="Mês">
            <Select {...select('month_key')}>
              <option value="">Todos os meses</option>
              {months.map((month) => <option key={month.month_key} value={month.month_key}>{month.month_label}</option>)}
            </Select>
          </Field>
          <Field label="Cartão ou conta">
            <Select {...select('bank_user_id')}>
              <option value="">Todos</option>
              {bankAccounts.map((account) => <option key={account.id} value={account.id}>{account.name}</option>)}
            </Select>
          </Field>
          <Field label="Categoria">
            <Select {...select('category_id')}>
              <option value="">Todas</option>
              {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
            </Select>
          </Field>
          <Field label="Situação">
            <Select {...select('status')}>
              <option value="">Todas</option>
              <option value="unpaid">Pendentes</option>
              <option value="paid">Pagas</option>
              <option value="overdue">Vencidas</option>
            </Select>
          </Field>
          <Field label="Recorrência">
            <Select {...select('recurring')}>
              <option value="">Todas</option>
              <option value="recurring">Só recorrentes</option>
              <option value="non_recurring">Só avulsas</option>
            </Select>
          </Field>
        </div>
        <div className="flex flex-wrap items-end gap-3">
          <div className="flex flex-col gap-1.5">
            <span className="text-[13px] font-medium text-content-secondary" aria-hidden="true">Tipo</span>
            <SegmentedControl label="Tipo" options={TYPES} value={filters.type} onChange={(value) => onChange('type', value)} />
          </div>
          <div className="flex flex-col gap-1.5">
            <span className="text-[13px] font-medium text-content-secondary" aria-hidden="true">Ordenar por</span>
            <div className="flex gap-2">
              <SegmentedControl label="Ordenar por" options={ORDERS} value={orderBy} onChange={(value) => onChange('order', `${value}_${value === 'title' ? 'asc' : 'desc'}`)} />
              <Button
                variant="secondary"
                iconOnly
                icon={descending ? ArrowDown : ArrowUp}
                aria-label={descending ? 'Ordem decrescente. Inverter' : 'Ordem crescente. Inverter'}
                onClick={() => onChange('order', `${orderBy}_${descending ? 'asc' : 'desc'}`)}
              />
            </div>
          </div>
          <Button variant="ghost" onClick={onClear} disabled={activeCount === 0}>Limpar filtros</Button>
        </div>
      </div>
    </div>
  )
}
