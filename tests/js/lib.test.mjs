import test from 'node:test'
import assert from 'node:assert/strict'
import { toISODate, monthToDate, nextDayOfMonth, daysUntilDayOfMonth } from '../../resources/js/Lib/dates.js'
import { closestMonthKey, currentMonthKey, monthLabel, shiftMonth, sortMonthlyGroups } from '../../resources/js/Lib/months.js'
import { filterInstallments, installmentStats, remainingInstallments } from '../../resources/js/Lib/installments.js'

test('a data local não pula para o dia seguinte à noite', () => {
  assert.equal(toISODate(new Date(2026, 11, 22, 23, 30)), '2026-12-22')
  assert.deepEqual(monthToDate(new Date(2026, 11, 22, 23, 30)), { startDate: '2026-12-01', endDate: '2026-12-22' })
  assert.equal(currentMonthKey(new Date(2026, 11, 31, 23, 30)), '2026-12')
})

test('próximo vencimento usa o tamanho real do mês', () => {
  assert.equal(daysUntilDayOfMonth(5, new Date(2026, 0, 31)), 5) // janeiro tem 31 dias
  assert.equal(daysUntilDayOfMonth(5, new Date(2026, 1, 28)), 5) // fevereiro tem 28
  assert.equal(daysUntilDayOfMonth(31, new Date(2026, 1, 10)), 18) // vira 28/02
  assert.equal(daysUntilDayOfMonth(22, new Date(2026, 11, 22, 20)), 0)
  assert.equal(toISODate(nextDayOfMonth(10, new Date(2026, 11, 22))), '2027-01-10')
  assert.equal(nextDayOfMonth(null), null)
  assert.equal(nextDayOfMonth(32), null)
})

test('meses: soma, rótulo, ordem e o mais próximo', () => {
  assert.equal(shiftMonth('2026-01', -1), '2025-12')
  assert.equal(shiftMonth('2026-12', 1), '2027-01')
  assert.equal(monthLabel('2026-12'), 'Dezembro de 2026')
  const groups = sortMonthlyGroups([{ month_key: '2026-10' }, { month_key: '2026-03' }, { month_key: '2026-10' }, {}])
  assert.deepEqual(groups.map((g) => g.month_key), ['2026-03', '2026-10'])
  assert.equal(closestMonthKey(groups, '2026-09'), '2026-10')
  assert.equal(closestMonthKey(groups, '2026-03'), '2026-03')
  assert.equal(closestMonthKey([], '2026-03'), null)
})

test('parcelas restantes: totais e linha usam a mesma conta', () => {
  const list = [
    { id: 1, title: 'TV', status: 'unpaid', total_installments: 10, current_installment: 4, installment_amount: 100 },
    { id: 2, title: 'Sofá', status: 'overdue', remaining_installments: 2, total_installments: 5, current_installment: 3, installment_amount: 50 },
    { id: 3, title: 'Mesa', status: 'paid', remaining_installments: 1, total_installments: 3, current_installment: 3, installment_amount: 30 },
  ]
  assert.equal(remainingInstallments(list[0]), 6)
  assert.equal(remainingInstallments(list[2]), 0)
  assert.deepEqual(installmentStats(list), { active: 2, paid: 1, overdue: 1, remainingAmount: 700, paidAmount: 640 })
  assert.deepEqual(filterInstallments(list, { status: 'active' }).map((t) => t.id), [1, 2])
  assert.deepEqual(filterInstallments(list, { search: 'sof' }).map((t) => t.id), [2])
  assert.deepEqual(filterInstallments(list, { sort: 'title_asc' }).map((t) => t.id), [3, 2, 1])
})
