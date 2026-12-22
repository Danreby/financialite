import { Pencil, Target, Trash2 } from 'lucide-react'
import { Badge, Button, ProgressBar } from '@/Components/ui'
import { formatCurrencyBRL } from '@/Lib/formatters'

const percent = (value) => `${Number(value || 0).toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%`

export default function GoalCard({ goal, onEdit, onDelete, onDeposit, onWithdraw }) {
  return (
    <li className="surface-card flex flex-col p-5">
      <div className="flex items-start gap-3">
        <span className="icon-chip text-lg" style={goal.color ? { backgroundColor: `${goal.color}33` } : undefined}>
          {goal.icon ? <span aria-hidden="true">{goal.icon}</span> : <Target aria-hidden="true" />}
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-sm font-semibold text-content-primary">{goal.title}</h3>
          {goal.description && <p className="truncate text-xs text-content-muted">{goal.description}</p>}
        </div>
        {goal.is_completed ? <Badge tone="success">Concluída</Badge> : !goal.is_active && <Badge>Inativa</Badge>}
      </div>

      <p className="mt-4 text-xl font-semibold tabular-nums text-content-primary">{formatCurrencyBRL(goal.current_amount)}</p>
      <p className="mb-2 text-xs text-content-muted">
        de {formatCurrencyBRL(goal.target_amount)}
        {!goal.is_completed && ` · faltam ${formatCurrencyBRL(goal.remaining)}`}
      </p>
      <ProgressBar aria-label={`Progresso de ${goal.title}`} value={goal.progress} valueText={percent(goal.progress)} tone={goal.is_completed ? 'success' : 'accent'} />

      <div className="mt-auto flex items-center gap-1 pt-4">
        {!goal.is_completed && <Button variant="secondary" size="sm" onClick={() => onDeposit(goal)}>Guardar</Button>}
        {goal.current_amount > 0 && <Button variant="ghost" size="sm" onClick={() => onWithdraw(goal)}>Retirar</Button>}
        <Button className="ml-auto" variant="ghost" size="sm" iconOnly icon={Pencil} aria-label={`Editar ${goal.title}`} title="Editar" onClick={() => onEdit(goal)} />
        <Button variant="ghost" size="sm" iconOnly icon={Trash2} aria-label={`Excluir ${goal.title}`} title="Excluir" onClick={() => onDelete(goal)} />
      </div>
    </li>
  )
}
