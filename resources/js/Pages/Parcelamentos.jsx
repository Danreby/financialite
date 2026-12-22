import { useMemo, useState } from 'react'
import { Head } from '@inertiajs/react'
import { CircleAlert, CircleCheck, Layers, SearchX, Wallet } from 'lucide-react'
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout'
import FadeInContainer, { FadeInItem } from '@/Components/common/FadeInContainer'
import InstallmentRow from '@/Components/system/parcelamentos/InstallmentRow'
import { Button, EmptyState, Field, PageHeader, SearchInput, SegmentedControl, Select, StatCard } from '@/Components/ui'
import { filterInstallments, installmentStats } from '@/Lib/installments'

const STATUS = [
  { value: 'active', label: 'Em aberto' },
  { value: 'overdue', label: 'Vencidos' },
  { value: 'paid', label: 'Quitados' },
  { value: 'all', label: 'Todos' },
]

const DEFAULTS = { status: 'active', card: '', category: '', search: '', sort: 'remaining_desc' }

export default function Parcelamentos({ installments = [], bankAccounts = [], categories = [] }) {
  const [filters, setFilters] = useState(DEFAULTS)
  const set = (key, value) => setFilters((current) => ({ ...current, [key]: value }))

  const filtered = useMemo(() => filterInstallments(installments, filters), [installments, filters])
  const stats = useMemo(() => installmentStats(installments), [installments])
  const isEmpty = installments.length === 0

  return (
    <AuthenticatedLayout>
      <Head title="Parcelamentos" />

      <FadeInContainer className="mx-auto w-full max-w-[1500px] space-y-5">
        <FadeInItem type="fast">
          <PageHeader title="Parcelamentos" subtitle="Quantas parcelas faltam em cada compra e quando ela termina." />
        </FadeInItem>

        {isEmpty ? (
          <FadeInItem type="subtle" className="surface-card">
            <EmptyState icon={Layers} title="Nenhuma compra parcelada" text="Compras no crédito em duas ou mais vezes aparecem aqui." />
          </FadeInItem>
        ) : (
          <>
            <FadeInItem type="subtle" className="grid grid-cols-2 gap-3 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
              <StatCard highlight className="col-span-2 lg:col-span-1" icon={Wallet} label="Falta pagar" value={stats.remainingAmount} money caption="Soma das parcelas em aberto" />
              <StatCard icon={Layers} label="Em aberto" value={stats.active} />
              <StatCard
                icon={CircleAlert}
                label="Vencidos"
                value={<span className={stats.overdue > 0 ? 'text-danger-strong' : undefined}>{stats.overdue}</span>}
              />
              <StatCard className="col-span-2 lg:col-span-1" icon={CircleCheck} label="Já pago" value={stats.paidAmount} money caption={`${stats.paid} ${stats.paid === 1 ? 'compra quitada' : 'compras quitadas'}`} />
            </FadeInItem>

            <FadeInItem type="subtle">
              <section className="surface-card p-4 sm:p-5">
                <div className="-mx-1 overflow-x-auto px-1 pb-1">
                  <SegmentedControl label="Situação" options={STATUS} value={filters.status} onChange={(value) => set('status', value)} />
                </div>
                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <Field label="Busca">
                    <SearchInput placeholder="Título ou descrição" maxLength={255} value={filters.search} onChange={(event) => set('search', event.target.value)} />
                  </Field>
                  <Field label="Cartão">
                    <Select value={filters.card} onChange={(event) => set('card', event.target.value)}>
                      <option value="">Todos os cartões</option>
                      {bankAccounts.map((account) => <option key={account.id} value={account.id}>{account.name}</option>)}
                    </Select>
                  </Field>
                  <Field label="Categoria">
                    <Select value={filters.category} onChange={(event) => set('category', event.target.value)}>
                      <option value="">Todas as categorias</option>
                      {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
                    </Select>
                  </Field>
                  <Field label="Ordenar por">
                    <Select value={filters.sort} onChange={(event) => set('sort', event.target.value)}>
                      <option value="remaining_desc">Mais parcelas restantes</option>
                      <option value="amount_desc">Maior valor</option>
                      <option value="completion_asc">Próximas a terminar</option>
                      <option value="title_asc">Nome</option>
                    </Select>
                  </Field>
                </div>

                <p className="mt-4 text-sm text-content-muted" aria-live="polite">
                  {filtered.length} {filtered.length === 1 ? 'compra' : 'compras'}
                </p>
                {filtered.length > 0 ? (
                  <ul className="mt-1 divide-y divide-line">
                    {filtered.map((tx) => <InstallmentRow key={tx.id} tx={tx} />)}
                  </ul>
                ) : (
                  <EmptyState
                    icon={SearchX}
                    title="Nada com esses filtros"
                    text="Troque a situação ou limpe os filtros para ver as outras compras."
                    action={<Button variant="secondary" onClick={() => setFilters({ ...DEFAULTS, status: 'all' })}>Ver todas</Button>}
                  />
                )}
              </section>
            </FadeInItem>
          </>
        )}
      </FadeInContainer>
    </AuthenticatedLayout>
  )
}
