import { useMemo, useState } from 'react'
import { Head, router } from '@inertiajs/react'
import axios from 'axios'
import { Pencil, Plus, SearchX, Tag, Trash2 } from 'lucide-react'
import { toast } from 'react-toastify'
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout'
import FadeInContainer, { FadeInItem } from '@/Components/common/FadeInContainer'
import CategoryForm from '@/Components/system/CategoryForm'
import { Button, ConfirmDialog, EmptyState, PageHeader, SearchInput, SegmentedControl } from '@/Components/ui'
import { errorMessage } from '@/Lib/formErrors'
import { getIconEmoji } from '@/Utils/categoryIcons'

function CategoryRow({ category, onEdit, onDelete }) {
  const emoji = getIconEmoji(category.icon)
  return (
    <li className="flex items-center gap-3 rounded-chip border border-line bg-surface-raised p-3">
      <span aria-hidden="true" className="icon-chip text-lg" style={category.color ? { backgroundColor: `${category.color}26` } : undefined}>
        {emoji ?? <Tag />}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-content-primary">{category.name}</p>
        <p className="text-xs text-content-muted">{category.type === 'income' ? 'Receita' : 'Despesa'}</p>
      </div>
      <Button variant="ghost" iconOnly icon={Pencil} aria-label={`Editar ${category.name}`} title="Editar" onClick={() => onEdit(category)} />
      <Button variant="ghost" iconOnly icon={Trash2} aria-label={`Excluir ${category.name}`} title="Excluir" onClick={() => onDelete(category)} />
    </li>
  )
}

export default function Categorias({ categories = [] }) {
  const [type, setType] = useState('all')
  const [search, setSearch] = useState('')
  // { type: 'form' | 'delete', category }
  const [modal, setModal] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const close = () => setModal(null)
  const refresh = () => router.reload({ only: ['categories'] })

  const visible = useMemo(() => {
    const term = search.trim().toLowerCase()
    return categories.filter((category) => (type === 'all' || category.type === type) && (!term || category.name.toLowerCase().includes(term)))
  }, [categories, type, search])

  const count = (kind) => categories.filter((category) => category.type === kind).length
  const types = [
    { value: 'all', label: `Todas (${categories.length})` },
    { value: 'expense', label: `Despesas (${count('expense')})` },
    { value: 'income', label: `Receitas (${count('income')})` },
  ]

  const remove = async () => {
    setDeleting(true)
    try {
      await axios.delete(route('categories.destroy', modal.category.id))
      toast.success('Categoria excluída.')
      close()
      refresh()
    } catch (error) {
      toast.error(errorMessage(error, 'Não foi possível excluir a categoria.'))
    } finally {
      setDeleting(false)
    }
  }

  const newCategory = <Button icon={Plus} onClick={() => setModal({ type: 'form', category: null })}>Nova categoria</Button>

  return (
    <AuthenticatedLayout>
      <Head title="Categorias" />

      <FadeInContainer className="mx-auto w-full max-w-[1500px] space-y-5">
        <FadeInItem type="fast">
          <PageHeader title="Categorias" subtitle="Separe seus gastos e receitas para ver para onde o dinheiro vai." actions={newCategory} />
        </FadeInItem>

        <FadeInItem type="subtle">
          <section className="surface-card p-4 sm:p-5">
            {categories.length === 0 ? (
              <EmptyState icon={Tag} title="Nenhuma categoria" text="Crie a primeira para classificar suas transações." action={newCategory} />
            ) : (
              <>
                <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                  <div className="-mx-1 overflow-x-auto px-1 py-1">
                    <SegmentedControl label="Tipo de categoria" options={types} value={type} onChange={setType} />
                  </div>
                  <div className="md:w-64">
                    <SearchInput aria-label="Buscar categoria" placeholder="Buscar categoria" maxLength={255} value={search} onChange={(event) => setSearch(event.target.value)} />
                  </div>
                </div>
                {visible.length > 0 ? (
                  <ul className="mt-4 grid grid-cols-1 gap-2 md:grid-cols-2 xl:grid-cols-3">
                    {visible.map((category) => (
                      <CategoryRow key={category.id} category={category} onEdit={(item) => setModal({ type: 'form', category: item })} onDelete={(item) => setModal({ type: 'delete', category: item })} />
                    ))}
                  </ul>
                ) : (
                  <EmptyState
                    icon={SearchX}
                    title="Nenhuma categoria encontrada"
                    text="Troque a busca ou o tipo."
                    action={<Button variant="secondary" onClick={() => { setSearch(''); setType('all') }}>Ver todas</Button>}
                  />
                )}
              </>
            )}
          </section>
        </FadeInItem>
      </FadeInContainer>

      <CategoryForm isOpen={modal?.type === 'form'} category={modal?.type === 'form' ? modal.category : null} categories={categories} onClose={close} onSuccess={refresh} />
      <ConfirmDialog
        open={modal?.type === 'delete'}
        onClose={close}
        onConfirm={remove}
        loading={deleting}
        title="Excluir categoria"
        description={`As transações de “${modal?.type === 'delete' ? modal.category.name : ''}” continuam no histórico, sem categoria.`}
      />
    </AuthenticatedLayout>
  )
}
