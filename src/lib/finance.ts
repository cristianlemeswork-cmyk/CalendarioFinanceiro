import { CURRENCY_FORMATTER } from '../constants/finance'
import type { CategoryTotal, Entry, EntryKind } from '../types/entry'

export type MonthlySummary = {
  entries: Entry[]
  incomeTotal: number
  expenseTotal: number
  incomeByType: CategoryTotal[]
  expenseByType: CategoryTotal[]
}

export function getMonthlySummary(
  entries: Entry[],
  visibleMonth: Date,
  incomeTypes: string[],
  expenseTypes: string[],
): MonthlySummary {
  const monthEntries = entries.filter((entry) => {
    const [year, month] = entry.date.split('-').map(Number)
    return year === visibleMonth.getFullYear() && month === visibleMonth.getMonth() + 1
  })
  const totalFor = (kind: EntryKind) => monthEntries
    .filter((entry) => entry.kind === kind)
    .reduce((sum, entry) => sum + entry.amount, 0)
  const totalsByType = (kind: EntryKind, types: string[]): CategoryTotal[] => types.map((type) => ({
    type,
    total: monthEntries
      .filter((entry) => entry.kind === kind && entry.type === type)
      .reduce((sum, entry) => sum + entry.amount, 0),
  }))

  return {
    entries: monthEntries,
    incomeTotal: totalFor('receita'),
    expenseTotal: totalFor('despesa'),
    incomeByType: totalsByType('receita', incomeTypes),
    expenseByType: totalsByType('despesa', expenseTypes),
  }
}

export function formatCurrency(amount: number): string {
  return CURRENCY_FORMATTER.format(amount)
}
