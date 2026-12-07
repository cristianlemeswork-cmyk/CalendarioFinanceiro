import { ArrowLeft, ArrowRight } from 'lucide-react'
import { MONTH_FORMATTER } from '../constants/finance'
import { CalendarGrid } from './CalendarGrid'
import type { Entry } from '../types/entry'

type CalendarCardProps = {
  visibleMonth: Date
  today: Date
  days: Date[]
  entries: Entry[]
  onMonthMove: (offset: number) => void
  onToday: () => void
  onEditDay: (date: string, entries: Entry[]) => void
  onDeleteDay: (date: string) => void
}

export function CalendarCard({ visibleMonth, today, days, entries, onMonthMove, onToday, onEditDay, onDeleteDay }: CalendarCardProps) {
  return (
    <div className="calendar-card">
      <div className="month-toolbar">
        <div className="month-heading">
          <h2>{MONTH_FORMATTER.format(visibleMonth)}</h2>
          <span className="month-year">{visibleMonth.getFullYear()}</span>
        </div>
        <div className="month-actions">
          <button className="today-button" onClick={onToday}>Hoje</button>
          <span className="action-divider" />
          <button className="nav-button" onClick={() => onMonthMove(-1)} aria-label={'M\u00eas anterior'}><ArrowLeft size={17} /></button>
          <button className="nav-button" onClick={() => onMonthMove(1)} aria-label={'Pr\u00f3ximo m\u00eas'}><ArrowRight size={17} /></button>
        </div>
      </div>
      <CalendarGrid
        days={days}
        visibleMonth={visibleMonth}
        today={today}
        entries={entries}
        onEditDay={onEditDay}
        onDeleteDay={onDeleteDay}
      />
    </div>
  )
}
