import { MIN_YEAR, MAX_YEAR } from '../constants/finance'

export function getCalendarDays(visibleMonth: Date): Date[] {
  const firstDay = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth(), 1)
  const mondayOffset = (firstDay.getDay() + 6) % 7
  const start = new Date(firstDay)
  start.setDate(firstDay.getDate() - mondayOffset)

  return Array.from({ length: 42 }, (_, index) => {
    const date = new Date(start)
    date.setDate(start.getDate() + index)
    return date
  })
}

export function getDateKey(date: Date): string {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-')
}

export function moveVisibleMonth(month: Date, offset: number): Date {
  const nextMonth = new Date(month.getFullYear(), month.getMonth() + offset, 1)
  if (nextMonth.getFullYear() < MIN_YEAR || nextMonth.getFullYear() > MAX_YEAR) return month
  return nextMonth
}

export function getMaxInstallments(month: Date): number {
  return (MAX_YEAR - month.getFullYear()) * 12 + 12 - month.getMonth()
}
