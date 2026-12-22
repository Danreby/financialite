import { ArrowLeftRight, ChartColumn, FileSpreadsheet, Landmark, ReceiptText, TrendingUp } from 'lucide-react'

export const AUTHOR = { name: 'Bernardo Santos Rolim', url: 'https://danreby.github.io/danreby-portifolio/' }
export const REPOSITORY_URL = 'https://github.com/Danreby/financialite'

export const LINKS = [
  { label: 'Portfólio', url: 'https://rolims.com/' },
  { label: 'GitHub', url: 'https://github.com/Danreby' },
  { label: 'LinkedIn', url: 'https://www.linkedin.com/in/bernardo-rolim-aa6802213/' },
]

export const FEATURES = [
  { icon: ReceiptText, title: 'Faturas', text: 'Veja cada fatura mês a mês e marque o que já foi pago.' },
  { icon: ArrowLeftRight, title: 'Transações', text: 'Registre compras no crédito e no débito, parceladas ou recorrentes.' },
  { icon: Landmark, title: 'Bancos e contas', text: 'Acompanhe o saldo de cada banco e as contas a pagar.' },
  { icon: ChartColumn, title: 'Relatórios', text: 'Compare meses, cartões e categorias para entender os gastos.' },
  { icon: TrendingUp, title: 'Projeção', text: 'Simule uma compra e veja quanto ela pesa nos próximos meses.' },
  { icon: FileSpreadsheet, title: 'Planilhas', text: 'Baixe tudo em Excel quando quiser.' },
]

export const TECHNOLOGIES = ['Laravel', 'React', 'Inertia.js', 'Tailwind CSS', 'MySQL', 'Vite', 'Framer Motion']

/** "Copia e cola" do PIX que o QR code de doação mostra. */
export const PIX_PAYLOAD =
  '00020126580014BR.GOV.BCB.PIX0136b82b0e92-1e07-4bf8-bc71-0f50d637dabc5204000053039865802BR5921Bernardo Santos Rolim6009SAO PAULO62140510PJqP5lNZeX63043E21'
