import { CalendarClock, Goal, PiggyBank, Trash2, Wallet } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

import { Button } from '@/components/shared/Button'
import type { SimulationRecord } from '@/data/simulation'
import { calcMonthlySavings } from '@/utils/simulation'

interface SimulationCardProps {
  simulation: SimulationRecord
  onDelete: (id: string) => void
}

export function SimulationCard({ simulation, onDelete }: SimulationCardProps) {
  const navigate = useNavigate()
  const monthlySavings = calcMonthlySavings(simulation)

  const formattedDate = simulation.date
    ? new Date(simulation.date).toLocaleDateString('pt-BR')
    : '—'

  return (
    <div className="bg-card flex flex-col gap-4 rounded-2xl p-6 shadow-[4px_4px_18px_0px_rgba(0,0,0,0.2)]">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="bg-primary flex h-9 w-9 shrink-0 items-center justify-center rounded-xl">
            <Goal size={18} className="text-primary-foreground" />
          </div>
          <div>
            <h3 className="text-foreground text-sm font-semibold">
              {simulation.goalName}
            </h3>
            <p className="text-muted-foreground text-xs">{formattedDate}</p>
          </div>
        </div>
        <button
          type="button"
          aria-label="Excluir simulação"
          onClick={() => onDelete(simulation.id)}
          className="text-muted-foreground cursor-pointer transition-opacity hover:opacity-70"
        >
          <Trash2 size={18} />
        </button>
      </div>

      <div className="flex flex-col gap-2 text-sm">
        <div className="text-muted-foreground flex items-center justify-between">
          <span className="flex items-center gap-1.5">
            <Wallet size={14} /> Custo da meta
          </span>
          <span className="text-foreground font-medium">
            R$ {simulation.goalAmount}
          </span>
        </div>
        <div className="text-muted-foreground flex items-center justify-between">
          <span className="flex items-center gap-1.5">
            <CalendarClock size={14} /> Prazo
          </span>
          <span className="text-foreground font-medium">
            {simulation.goalDeadline} meses
          </span>
        </div>
        <div className="text-muted-foreground flex items-center justify-between">
          <span className="flex items-center gap-1.5">
            <PiggyBank size={14} /> Economia mensal
          </span>
          <span className="text-foreground font-medium">
            R${' '}
            {monthlySavings.toLocaleString('pt-BR', {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </span>
        </div>
      </div>

      <Button
        variant="secondary"
        className="mt-2 justify-center rounded-xl"
        onClick={() => void navigate(`/resultado/${simulation.id}`)}
      >
        Ver detalhes
      </Button>
    </div>
  )
}
