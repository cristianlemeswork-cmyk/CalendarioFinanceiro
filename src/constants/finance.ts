import type { EntryKind } from '../types/entry'

export const INCOME_TYPES = ['Sal\u00e1rio', 'VR', 'VT', 'Extra']
export const EXPENSE_TYPES = ['Mercado', 'Roupa', 'Casa', 'Mobilidade', 'Extra']
export const ENTRY_TYPES: Record<EntryKind, string[]> = {
  receita: INCOME_TYPES,
  despesa: EXPENSE_TYPES,
}

export const MIN_YEAR = 2026
export const MAX_YEAR = 2050
export const YEARS = Array.from(
  { length: MAX_YEAR - MIN_YEAR + 1 },
  (_, index) => MIN_YEAR + index,
)

export const WEEKDAYS = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'S\u00e1b', 'Dom']
export const MONTH_NAMES = Array.from(
  { length: 12 },
  (_, month) => new Intl.DateTimeFormat('pt-BR', { month: 'long' }).format(new Date(2026, month, 1)),
)

export const MONTH_FORMATTER = new Intl.DateTimeFormat('pt-BR', {
  month: 'long',
  year: 'numeric',
})
export const FULL_DATE_FORMATTER = new Intl.DateTimeFormat('pt-BR', {
  dateStyle: 'full',
})
export const CURRENCY_FORMATTER = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
})
