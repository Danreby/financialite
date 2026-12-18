import { useState } from 'react'
import { Link, router } from '@inertiajs/react'
import { CalendarRange, CreditCard, FileSpreadsheet, Tag, TrendingUp } from 'lucide-react'
import CardForm from '@/Components/system/CardForm'
import CategoryForm from '@/Components/system/CategoryForm'
import FaturaImportModal from '@/Components/system/fatura/import/FaturaImportModal'
import { useNewTransaction } from '@/Components/system/transactions/NewTransactionProvider'

const ACTION =
  'group inline-flex h-10 shrink-0 snap-start items-center gap-2 rounded-chip border border-line bg-surface-raised px-3 ' +
  'text-[13px] font-medium text-content-secondary shadow-card transition-[background-color,border-color,color] duration-150 ease-out ' +
  'hover:border-theme-accent/40 hover:bg-theme-accent/10 hover:text-content-primary ' +
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme-accent active:translate-y-px'

function Action({ icon: Icon, label, ...props }) {
  const Tag = props.href ? Link : 'button'
  return (
    <Tag type={props.href ? undefined : 'button'} className={ACTION} {...props}>
      <Icon aria-hidden="true" className="h-4 w-4 text-theme-accent-text" />
      {label}
    </Tag>
  )
}

/**
 * Atalhos do dashboard numa linha logo abaixo do título, antes dos
 * indicadores: é o primeiro bloco que se vê. "Nova despesa" fica de fora
 * porque já é o botão principal do cabeçalho. No celular a linha rola para o
 * lado em vez de quebrar em várias; do sm em diante, quebra se faltar espaço.
 * Entrada usa o formulário global (NewTransactionProvider).
 */
export default function QuickActions({ categories = [], onChanged, className = '' }) {
  const { openNewIncome } = useNewTransaction()
  const [open, setOpen] = useState(null)
  const close = () => setOpen(null)

  return (
    <>
      <section aria-label="Ações rápidas" className={className}>
        <div className="-mx-3 flex snap-x scroll-px-3 gap-2 overflow-x-auto px-3 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0 [&::-webkit-scrollbar]:hidden">
          <Action icon={TrendingUp} label="Nova entrada" onClick={openNewIncome} />
          <Action icon={CreditCard} label="Adicionar cartão" onClick={() => setOpen('card')} />
          <Action icon={Tag} label="Adicionar categoria" onClick={() => setOpen('category')} />
          <Action icon={FileSpreadsheet} label="Importar planilha" onClick={() => setOpen('import')} />
          <Action icon={CalendarRange} label="Resumo mensal" href={route('resumo-mensal.index')} />
        </div>
      </section>

      <CardForm
        isOpen={open === 'card'}
        onClose={close}
        onSuccess={() => router.reload({ only: ['bankAccounts'], preserveScroll: true, preserveState: true })}
      />
      <CategoryForm
        isOpen={open === 'category'}
        onClose={close}
        categories={categories}
        onSuccess={() => router.reload({ only: ['categories'], preserveScroll: true, preserveState: true })}
      />
      <FaturaImportModal isOpen={open === 'import'} onClose={close} onImported={onChanged} />
    </>
  )
}
