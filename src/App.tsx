import { useMemo, useState } from 'react'
import { AppHeader } from './components/AppHeader'
import { CalendarCard } from './components/CalendarCard'
import { EntryDialogs } from './components/EntryDialogs'
import { FinancialSidebar } from './components/FinancialSidebar'
import { IntroActions } from './components/IntroActions'
import { EXPENSE_TYPES, INCOME_TYPES } from './constants/finance'
import { useEntryStore } from './hooks/useEntryStore'
import { getCalendarDays, getMaxInstallments, moveVisibleMonth } from './lib/calendar'
import { createInstallmentEntries, exportEntriesToCsv } from './lib/entries'
import { getMonthlySummary } from './lib/finance'
import type { Entry, EntryKind } from './types/entry'

export default function App() {
  const [visibleMonth, setVisibleMonth] = useState(() => new Date(2026, 11, 1))
  const [entryKind, setEntryKind] = useState<EntryKind | null>(null)
  const [editingEntryId, setEditingEntryId] = useState<number | null>(null)
  const [editingDate, setEditingDate] = useState<string | null>(null)
  const { entries, setEntries, saveStatus, saveError, markUnsaved, saveEntries } = useEntryStore()
  const days = useMemo(() => getCalendarDays(visibleMonth), [visibleMonth])
  const summary = getMonthlySummary(entries, visibleMonth, INCOME_TYPES, EXPENSE_TYPES)
  const maxInstallments = getMaxInstallments(visibleMonth)
  const today = new Date()
  const entryBeingEdited = entries.find((entry) => entry.id === editingEntryId)

  const moveMonth = (offset: number) => {
    setVisibleMonth((month) => moveVisibleMonth(month, offset))
  }

  const openEntry = (kind: EntryKind) => {
    setEditingEntryId(null)
    setEditingDate(null)
    setEntryKind(kind)
  }

  const closeEntry = () => {
    setEntryKind(null)
    setEditingEntryId(null)
  }

  const editDay = (date: string, dayEntries: Entry[]) => {
    if (dayEntries.length === 1) {
      setEditingEntryId(dayEntries[0].id)
      setEntryKind(dayEntries[0].kind)
      return
    }
    setEditingDate(date)
  }

  const editEntry = (entry: Entry) => {
    setEditingDate(null)
    setEditingEntryId(entry.id)
    setEntryKind(entry.kind)
  }

  const deleteDay = (date: string) => {
    setEntries((current) => current.filter((entry) => entry.date !== date))
    markUnsaved()
  }

  const submitEntry = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!entryKind) return

    const form = new FormData(event.currentTarget)
    const amount = Number(String(form.get('amount')).replace(',', '.'))
    const date = String(form.get('date'))
    const type = String(form.get('type'))
    const name = String(form.get('name')).trim()
    if (!(amount > 0)) return

    if (editingEntryId !== null) {
      setEntries((current) => current.map((entry) => entry.id === editingEntryId ? { ...entry, kind: entryKind, date, type, name, amount } : entry))
      markUnsaved()
      closeEntry()
      return
    }

    const installments = entryKind === 'despesa' ? Number(form.get('installments')) : 1
    if (!Number.isInteger(installments) || installments < 1) return
    const newEntries = createInstallmentEntries({ kind: entryKind, date, type, name, amount, installments })
    if (!newEntries) return

    setEntries((current) => [...current, ...newEntries])
    markUnsaved()
    setEntryKind(null)
  }

  return (
    <main className="page-shell">
      <AppHeader />
      <section className="calendar-section" aria-label={'Calend\u00e1rio mensal'}>
        <div className="intro-row">
          <div>
            <p className="eyebrow">VIS&Atilde;O GERAL</p>
            <h1>Seu calend&aacute;rio<span className="title-period">.</span></h1>
            <p className="subtitle">Um espa&ccedil;o para organizar os seus dias.</p>
          </div>
          <IntroActions
            visibleMonth={visibleMonth}
            saveStatus={saveStatus}
            saveError={saveError}
            onMonthChange={(month) => setVisibleMonth(new Date(visibleMonth.getFullYear(), month, 1))}
            onYearChange={(year) => setVisibleMonth(new Date(year, visibleMonth.getMonth(), 1))}
            onCreateEntry={openEntry}
            onExport={() => exportEntriesToCsv(entries)}
            onSave={saveEntries}
          />
        </div>

        <div className="calendar-layout">
          <CalendarCard
            visibleMonth={visibleMonth}
            today={today}
            days={days}
            entries={entries}
            onMonthMove={moveMonth}
            onToday={() => setVisibleMonth(new Date(today.getFullYear(), today.getMonth(), 1))}
            onEditDay={editDay}
            onDeleteDay={deleteDay}
          />
          <FinancialSidebar
            incomeTotal={summary.incomeTotal}
            expenseTotal={summary.expenseTotal}
            balance={summary.incomeTotal - summary.expenseTotal}
            incomeByType={summary.incomeByType}
            expenseByType={summary.expenseByType}
          />
        </div>
        <p className="bottom-note">Um dia de cada vez. <span>Voc&ecirc; est&aacute; no controle.</span></p>
        <p className="signature">{'Programador respons\u00e1vel: Cristian Lemes'}</p>
      </section>
      <EntryDialogs
        entries={entries}
        editingDate={editingDate}
        entryKind={entryKind}
        entryBeingEdited={entryBeingEdited}
        visibleMonth={visibleMonth}
        maxInstallments={maxInstallments}
        onSelectEntry={editEntry}
        onCloseEditDate={() => setEditingDate(null)}
        onCloseEntry={closeEntry}
        onSubmit={submitEntry}
      />
    </main>
  )
}
