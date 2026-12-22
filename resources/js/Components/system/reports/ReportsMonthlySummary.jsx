import { Badge, Button, Card, Table, TBody, TCell, TH, THead, TRow } from '@/Components/ui'
import { formatCurrencyBRL } from '@/Lib/formatters'

export default function ReportsMonthlySummary({ months = [], currentMonth, onSelect }) {
  return (
    <Card title="Mês a mês" subtitle="Abra um mês para ver os lançamentos dele.">
      <Table caption="Despesas por mês">
        <THead>
          <TRow>
            <TH>Mês</TH>
            <TH align="right">Total</TH>
            <TH align="right" className="hidden sm:table-cell">Crédito</TH>
            <TH align="right" className="hidden sm:table-cell">Débito</TH>
            <TH align="right" className="hidden md:table-cell">A pagar</TH>
            <TH align="right" className="hidden md:table-cell">Lançamentos</TH>
            <TH><span className="sr-only">Ações</span></TH>
          </TRow>
        </THead>
        <TBody>
          {[...months].reverse().map((month) => (
            <TRow key={month.key}>
              <TCell className="font-medium text-content-primary">
                {month.label}
                {month.key > currentMonth && <Badge className="ml-2">Futuro</Badge>}
              </TCell>
              <TCell align="right" className="font-semibold text-content-primary">{formatCurrencyBRL(month.total)}</TCell>
              <TCell align="right" className="hidden sm:table-cell">{formatCurrencyBRL(month.credit)}</TCell>
              <TCell align="right" className="hidden sm:table-cell">{formatCurrencyBRL(month.debit)}</TCell>
              <TCell align="right" className="hidden md:table-cell">{formatCurrencyBRL(month.pending)}</TCell>
              <TCell align="right" className="hidden md:table-cell">{month.count}</TCell>
              <TCell align="right">
                <Button variant="ghost" size="sm" onClick={() => onSelect(month)} aria-label={`Ver lançamentos de ${month.label}`}>Ver</Button>
              </TCell>
            </TRow>
          ))}
        </TBody>
      </Table>
    </Card>
  )
}
