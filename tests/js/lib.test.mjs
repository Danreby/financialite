import { errorMessage } from '../../resources/js/Lib/formErrors.js'
import { parseMoney, toMoneyInput } from '../../resources/js/Lib/money.js'
import { maskPhone } from '../../resources/js/Lib/masks.js'
import { applySimulations } from '../../resources/js/Lib/simulations.js'
import { billStartDate, billStats, defaultDueDate, filterBills, groupBills } from '../../resources/js/Lib/bills.js'
import { groupByCategory, periodDays } from '../../resources/js/Lib/statement.js'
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

test('extrato: agrupa por categoria e conta os dias do período', () => {
  const days = [
    { transactions: [{ type: 'credit', amount: 300, installment_amount: 100, category_name: 'Mercado' }, { type: 'debit', amount: 40 }] },
    { transactions: [{ type: 'debit', amount: 20, category_name: 'Mercado' }] },
  ]
  assert.deepEqual(groupByCategory(days).map((g) => [g.name, g.total, g.count]), [['Mercado', 120, 2], ['Sem categoria', 40, 1]])
  assert.equal(periodDays('2026-12-01', '2026-12-22'), 22)
  assert.equal(periodDays('', ''), 1)
})

test('contas: totais, grupos e vencimento sugerido', () => {
  const inDays = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return toISODate(d) }
  const bills = [
    { id: 1, title: 'Aluguel', status: 'active', recurrence_type: 'monthly', amount: '1500.00', due_day: 10, next_due_date: inDays(-2) },
    { id: 2, title: 'Luz', status: 'active', recurrence_type: 'monthly', amount: null, due_day: 20, next_due_date: inDays(5) },
    { id: 3, title: 'IPTU', status: 'inactive', recurrence_type: 'yearly', amount: '600.00', due_day: 5 },
  ]
  const stats = billStats(bills)
  assert.deepEqual([stats.monthly, stats.yearly, stats.overdue, stats.upcoming, stats.inactive], [1500, 18000, 1, 1, 1])
  assert.deepEqual(groupBills(bills).map((g) => g.key), ['overdue', 'week', 'inactive'])
  assert.deepEqual(filterBills(bills, { search: 'lu' }).map((b) => b.id), [1, 2])
  assert.equal(defaultDueDate({ recurrence_type: 'monthly', due_day: 31 }, new Date(2026, 1, 10)), '2026-02-28')
})

test('simulação parcelada acaba na última parcela e a recorrente não acaba', () => {
  const months = ['2026-11', '2026-12', '2027-01', '2027-02'].map((month) => ({ month, total: 100, items: [] }))
  const installments = { id: 'a', title: 'Notebook', amount: 300, installments: 2, recurring: false, startMonth: '2026-12' }
  const recurring = { id: 'b', title: 'Academia', amount: 90, installments: 1, recurring: true, startMonth: '2027-01' }
  assert.deepEqual(applySimulations(months, [installments, recurring]).map((month) => month.total), [100, 250, 340, 190])
  assert.equal(months[1].total, 100)
})

test('máscara de telefone aceita fixo, celular e valor já formatado', () => {
  assert.equal(maskPhone('1'), '(1')
  assert.equal(maskPhone('1191'), '(11) 91')
  assert.equal(maskPhone('1132654321'), '(11) 3265-4321')
  assert.equal(maskPhone('(11) 91234-5678'), '(11) 91234-5678')
  assert.equal(maskPhone(null), '')
})

test('valor digitado: formato brasileiro e o decimal que a API devolve', () => {
  assert.deepEqual(['1500.00', '1.500,50', '1500,5', '1.500', '1.234.567,89', 'R$ 10,00', 12.3].map(parseMoney), [1500, 1500.5, 1500.5, 1500, 1234567.89, 10, 12.3])
  assert.deepEqual(['', null, undefined, 'abc', '-5', '1,2,3', NaN].map(parseMoney), Array(7).fill(null))
  assert.deepEqual(['1500.00', 80.5, 0, null, ''].map(toMoneyInput), ['1500,00', '80,50', '', '', ''])
  assert.equal(parseMoney(toMoneyInput('1500.00')), 1500)
})

test('início da conta: vencimento da conta única e nada muda na edição comum', () => {
  const today = new Date(2026, 11, 30)
  const none = { recurrence_type: 'none', due_day: 10 }
  assert.equal(billStartDate(null, none, today), '2027-01-10')
  assert.equal(billStartDate(null, { recurrence_type: 'monthly', due_day: 10 }, today), '2026-12-30')
  assert.equal(billStartDate(none, none, today), undefined)
  assert.equal(billStartDate(none, { ...none, due_day: 31 }, today), '2026-12-31')
  assert.equal(billStartDate({ recurrence_type: 'yearly', due_day: 5 }, { recurrence_type: 'yearly', due_day: 8 }, today), undefined)
})

test('mensagem de erro: validação, domínio, framework e padrão', () => {
  const failed = (data) => ({ response: { data } })
  assert.equal(errorMessage(failed({ message: 'Título (e mais 1 erro)', errors: { title: ['Informe o título.'] } }), 'x'), 'Informe o título.')
  assert.equal(errorMessage(failed({ error: 'Já existe um orçamento para este mês.' }), 'x'), 'Já existe um orçamento para este mês.')
  assert.equal(errorMessage(failed({ message: 'Muitas tentativas.' }), 'x'), 'Muitas tentativas.')
  assert.equal(errorMessage(new Error('Network Error'), 'Sem conexão.'), 'Sem conexão.')
})
