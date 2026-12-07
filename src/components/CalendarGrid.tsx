import { Pencil, Trash2 } from 'lucide-react'
import { FULL_DATE_FORMATTER, MONTH_FORMATTER, WEEKDAYS } from '../constants/finance'
import { getDateKey } from '../lib/calendar'
import { formatCurrency } from '../lib/finance'
import type { Entry } from '../types/entry'

type CalendarGridProps = {
  days: Date[]
  visibleMonth: Date
  today: Date
  entries: Entry[]
  onEditDay: (date: string, entries: Entry[]) => void
  onDeleteDay: (date: string) => void
}

export function CalendarGrid({ days, visibleMonth, today, entries, onEditDay, onDeleteDay }: CalendarGridProps) {
  return (
    <div className="calendar-grid" role="grid" aria-label={MONTH_FORMATTER.format(visibleMonth)}>
      {WEEKDAYS.map((day) => <div className="weekday" role="columnheader" key={day}>{day}</div>)}
      {days.map((date) => {
        const inMonth = date.getMonth() === visibleMonth.getMonth()
        const isToday = date.toDateString() === today.toDateString()
        const dateKey = getDateKey(date)
        const dayEntries = entries.filter((entry) => entry.date === dateKey)
        const className = 'day-cell' + (inMonth ? '' : ' outside-month') + (isToday ? ' is-today' : '')

        return (
          <div className={className} role="gridcell" aria-label={FULL_DATE_FORMATTER.format(date)} key={date.toISOString()}>
            <span className="day-number">{date.getDate()}</span>
            {dayEntries.length > 0 && <div className="day-actions">
              <button type="button" className="day-action edit" aria-label={'Editar lan\u00e7amentos de ' + FULL_DATE_FORMATTER.format(date)} title="Editar" onClick={() => onEditDay(dateKey, dayEntries)}><Pencil size={12} /></button>
              <button type="button" className="day-action delete" aria-label={'Excluir lan\u00e7amentos de ' + FULL_DATE_FORMATTER.format(date)} title="Excluir" onClick={() => onDeleteDay(dateKey)}><Trash2 size={12} /></button>
            </div>}
            {isToday && <span className="today-label">Hoje</span>}
            {dayEntries.map((entry) => (
              <span className={'entry-chip ' + entry.kind} key={entry.id} title={entry.type + ' \u00b7 ' + entry.name + ' \u00b7 ' + formatCurrency(entry.amount)}>
                <strong>{(entry.kind === 'receita' ? '+' : '\u2212') + ' ' + formatCurrency(entry.amount)}</strong>
                <span>{entry.type + ' · ' + entry.name}</span>
              </span>
            ))}
          </div>
        )
      })}
    </div>
  )
}
