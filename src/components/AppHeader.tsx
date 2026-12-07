import { CalendarDays } from 'lucide-react'

export function AppHeader() {
  return (
    <header className="topbar">
      <a className="brand" href="#inicio" aria-label={'Calend\u00e1rio, in\u00edcio'}>
        <span className="brand-mark"><CalendarDays size={19} strokeWidth={2.2} /></span>
        <span>Calendario financeiro</span>
      </a>
      <div className="topbar-right">
        <span className="year-label">SEU ANO, NO SEU RITMO</span>
        <span className="avatar">C</span>
      </div>
    </header>
  )
}
