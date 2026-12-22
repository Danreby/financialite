import { monthKeyToIndex } from './months.js'

/** Quanto a simulação pesa em um mês ("AAAA-MM"); 0 antes de começar ou depois da última parcela. */
export function simulatedAmount(simulation, month) {
  const passed = monthKeyToIndex(month) - monthKeyToIndex(simulation.startMonth)
  if (passed < 0) return 0
  if (simulation.recurring) return simulation.amount
  return passed < simulation.installments ? simulation.amount / simulation.installments : 0
}

/** Soma as simulações aos meses vindos do servidor, sem mudar os originais. */
export function applySimulations(months, simulations) {
  return months.map((month) => {
    const items = simulations
      .map((simulation) => ({ kind: 'simulated', id: simulation.id, title: simulation.title, amount: simulatedAmount(simulation, month.month) }))
      .filter((item) => item.amount > 0)
    const simulated = items.reduce((sum, item) => sum + item.amount, 0)
    return { ...month, committed: month.total, simulated, total: month.total + simulated, items: [...month.items, ...items] }
  })
}
