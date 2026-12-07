import { MAX_YEAR, MIN_YEAR } from '../constants/finance'
import type { Entry, EntryKind } from '../types/entry'

export type NewEntryDetails = {
  kind: EntryKind
  date: string
  type: string
  name: string
  amount: number
  installments: number
}

export function createInstallmentEntries(details: NewEntryDetails): Entry[] | null {
  const [startYear, startMonth, startDay] = details.date.split('-').map(Number)
  const availableMonths = (MAX_YEAR - startYear) * 12 + 12 - startMonth + 1
  if (startYear < MIN_YEAR || startYear > MAX_YEAR || details.installments > availableMonths) return null

  const totalCents = Math.round(details.amount * 100)
  const baseCents = Math.floor(totalCents / details.installments)
  const remainderCents = totalCents % details.installments
  const firstId = Date.now()

  return Array.from({ length: details.installments }, (_, index) => {
    const monthDate = new Date(startYear, startMonth - 1 + index, 1)
    const lastDay = new Date(monthDate.getFullYear(), monthDate.getMonth() + 1, 0).getDate()
    monthDate.setDate(Math.min(startDay, lastDay))
    const date = [
      monthDate.getFullYear(),
      String(monthDate.getMonth() + 1).padStart(2, '0'),
      String(monthDate.getDate()).padStart(2, '0'),
    ].join('-')
    const cents = baseCents + (index < remainderCents ? 1 : 0)

    return {
      id: firstId + index,
      kind: details.kind,
      date,
      type: details.type,
      name: details.name,
      amount: cents / 100,
    }
  })
}

function escapeCsvCell(value: string): string {
  return '"' + value.replace(/"/g, '""') + '"'
}

export function exportEntriesToCsv(entries: Entry[]): void {
  const rows = [
    ['Data', 'Nome', 'Valor'],
    ...entries.map((entry) => {
      const [year, month, day] = entry.date.split('-')
      const sign = entry.kind === 'receita' ? '+' : '\u2212'
      return [day + '/' + month + '/' + year, entry.name, sign + entry.amount.toFixed(2).replace('.', ',')]
    }),
  ]
  const csv = '\uFEFF' + rows.map((row) => row.map(escapeCsvCell).join(';')).join('\r\n')
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }))
  const link = document.createElement('a')
  link.href = url
  link.download = 'calendario-financeiro.csv'
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 0)
}
