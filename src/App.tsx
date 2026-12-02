import { useEffect, useMemo, useState } from 'react'
import { ArrowLeft, ArrowRight, CalendarDays, ChevronDown, Download, Pencil, Plus, Save, Trash2, X } from 'lucide-react'

type EntryKind = 'receita' | 'despesa'
type Entry = { id: number; kind: EntryKind; date: string; type: string; name: string; amount: number }
type SaveStatus = 'loading' | 'saved' | 'unsaved' | 'saving' | 'error'
const incomeTypes = ['Salário', 'VR', 'VT', 'Extra']
const expenseTypes = ['Mercado', 'Roupa', 'Casa', 'Mobilidade', 'Extra']
const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

const weekdays = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom']
const monthFormatter = new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' })
const fullDateFormatter = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'full' })

function App() {
  const [visibleMonth, setVisibleMonth] = useState(() => new Date(2026, 11, 1))
  const [addMenuOpen, setAddMenuOpen] = useState(false)
  const [entryKind, setEntryKind] = useState<EntryKind | null>(null)
  const [entries, setEntries] = useState<Entry[]>([])
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('loading')
  const [saveError, setSaveError] = useState('')
  const [editingEntryId, setEditingEntryId] = useState<number | null>(null)
  const [editingDate, setEditingDate] = useState<string | null>(null)
  useEffect(() => {
    let active = true
    fetch('/api/entries')
      .then(async (response) => {
        if (!response.ok) throw new Error('load failed')
        const data: unknown = await response.json()
        if (!Array.isArray(data)) throw new Error('invalid data')
        if (active) {
          setEntries(data as Entry[])
          setSaveStatus('saved')
          setSaveError('')
        }
      })
      .catch(() => {
        if (active) {
          setSaveStatus('error')
          setSaveError('Nao foi possivel carregar data.json. Reinicie o app e tente novamente.')
        }
      })
    return () => { active = false }
  }, [])
  const monthNames = Array.from({ length: 12 }, (_, month) => new Intl.DateTimeFormat('pt-BR', { month: 'long' }).format(new Date(2026, month, 1)))
  const years = Array.from({ length: 25 }, (_, index) => 2026 + index)
  const monthEntries = entries.filter((entry) => { const [year, month] = entry.date.split('-').map(Number); return year === visibleMonth.getFullYear() && month === visibleMonth.getMonth() + 1 })
  const incomeTotal = monthEntries.filter((entry) => entry.kind === 'receita').reduce((sum, entry) => sum + entry.amount, 0)
  const expenseTotal = monthEntries.filter((entry) => entry.kind === 'despesa').reduce((sum, entry) => sum + entry.amount, 0)
  const maxInstallments = (2050 - visibleMonth.getFullYear()) * 12 + 12 - visibleMonth.getMonth()
  const incomeByType = incomeTypes.map((type) => ({ type, total: monthEntries.filter((entry) => entry.kind === 'receita' && entry.type === type).reduce((sum, entry) => sum + entry.amount, 0) }))
  const expenseByType = expenseTypes.map((type) => ({ type, total: monthEntries.filter((entry) => entry.kind === 'despesa' && entry.type === type).reduce((sum, entry) => sum + entry.amount, 0) }))
  const days = useMemo(() => {
    const firstDay = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth(), 1)
    const mondayOffset = (firstDay.getDay() + 6) % 7
    const start = new Date(firstDay)
    start.setDate(firstDay.getDate() - mondayOffset)
    return Array.from({ length: 42 }, (_, index) => {
      const date = new Date(start)
      date.setDate(start.getDate() + index)
      return date
    })
  }, [visibleMonth])

  const moveMonth = (offset: number) => {
    setVisibleMonth((month) => {
      const nextMonth = new Date(month.getFullYear(), month.getMonth() + offset, 1)
      return nextMonth.getFullYear() < 2026 || nextMonth.getFullYear() > 2050 ? month : nextMonth
    })
  }
  const today = new Date()
  const entryBeingEdited = entries.find((entry) => entry.id === editingEntryId)
  const openEntry = (kind: EntryKind) => {
    setAddMenuOpen(false)
    setEditingEntryId(null)
    setEditingDate(null)
    setEntryKind(kind)
  }
  const closeEntryDialog = () => {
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
  const deleteDay = (date: string) => {
    setEntries((current) => current.filter((entry) => entry.date !== date))
    setSaveStatus('unsaved')
  }
  const saveEntries = async () => {
    if (saveStatus === 'loading' || saveStatus === 'saving' || saveStatus === 'error') return
    setSaveStatus('saving')
    setSaveError('')
    try {
      const response = await fetch('/api/entries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(entries, null, 2),
      })
      if (!response.ok) throw new Error('save failed')
      setSaveStatus('saved')
    } catch {
      setSaveStatus('error')
      setSaveError('Nao foi possivel salvar data.json. Verifique se o servidor local esta ativo.')
    }
  }

  const exportEntries = () => {
    const escapeCell = (value: string) => '"' + value.replace(/"/g, '""') + '"'
    const rows = [
      ['Data', 'Nome', 'Valor'],
      ...entries.map((entry) => {
        const [year, month, day] = entry.date.split('-')
        const sign = entry.kind === 'receita' ? '+' : '\u2212'
        const value = sign + entry.amount.toFixed(2).replace('.', ',')
        return [day + '/' + month + '/' + year, entry.name, value]
      }),
    ]
    const csv = '\uFEFF' + rows.map((row) => row.map(escapeCell).join(';')).join('\r\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }))
    const link = document.createElement('a')
    link.href = url
    link.download = 'calendario-financeiro.csv'
    document.body.appendChild(link)
    link.click()
    link.remove()
    window.setTimeout(() => URL.revokeObjectURL(url), 0)
  }

  const submitEntry = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const amount = Number(String(form.get('amount')).replace(',', '.'))
    const dateValue = String(form.get('date'))
    const installmentCount = entryKind === 'despesa' && editingEntryId === null ? Number(form.get('installments')) : 1
    if (!(amount > 0) || !Number.isInteger(installmentCount) || installmentCount < 1) return

    const type = String(form.get('type'))
    const name = String(form.get('name')).trim()
    if (editingEntryId !== null) {
      setEntries((current) => current.map((entry) => entry.id === editingEntryId ? { ...entry, kind: entryKind!, date: dateValue, type, name, amount } : entry))
      setSaveStatus('unsaved')
      closeEntryDialog()
      return
    }

    const [startYear, startMonth, startDay] = dateValue.split('-').map(Number)
    const availableMonths = (2050 - startYear) * 12 + 12 - startMonth + 1
    if (startYear < 2026 || startYear > 2050 || installmentCount > availableMonths) return

    const totalCents = Math.round(amount * 100)
    const baseCents = Math.floor(totalCents / installmentCount)
    const remainderCents = totalCents % installmentCount
    const firstId = Date.now()
    const newEntries = Array.from({ length: installmentCount }, (_, index) => {
      const monthDate = new Date(startYear, startMonth - 1 + index, 1)
      const lastDay = new Date(monthDate.getFullYear(), monthDate.getMonth() + 1, 0).getDate()
      monthDate.setDate(Math.min(startDay, lastDay))
      const entryDate = [monthDate.getFullYear(), String(monthDate.getMonth() + 1).padStart(2, '0'), String(monthDate.getDate()).padStart(2, '0')].join('-')
      const cents = baseCents + (index < remainderCents ? 1 : 0)
      return { id: firstId + index, kind: entryKind!, date: entryDate, type, name, amount: cents / 100 }
    })
    setEntries((current) => [...current, ...newEntries])
    setSaveStatus('unsaved')
    setEntryKind(null)
  }

  return (
    <main className="page-shell">
      <header className="topbar">
        <a className="brand" href="#inicio" aria-label="Calendário, início">
          <span className="brand-mark"><CalendarDays size={19} strokeWidth={2.2} /></span>
          <span>calendário<span className="brand-light">.</span></span>
        </a>
        <div className="topbar-right"><span className="year-label">SEU ANO, NO SEU RITMO</span><span className="avatar">C</span></div>
      </header>

      <section className="calendar-section" aria-label="Calendário mensal">
        <div className="intro-row">
          <div>
            <p className="eyebrow">VISÃO GERAL</p>
            <h1>Seu calendário<span className="title-period">.</span></h1>
            <p className="subtitle">Um espaço para organizar os seus dias.</p>
          </div>
          <div className="intro-actions">
            <label className="month-select-wrap">
              <span className="sr-only">{'Selecionar m\u00eas'}</span>
              <select className="month-select" value={visibleMonth.getMonth()} onChange={(event) => setVisibleMonth(new Date(visibleMonth.getFullYear(), Number(event.target.value), 1))}>
                {monthNames.map((month, index) => <option value={index} key={month}>{month}</option>)}
              </select>
              <ChevronDown size={15} aria-hidden="true" />
            </label>
            <label className="year-select-wrap">
              <span className="sr-only">Selecionar ano</span>
              <select className="year-select" value={visibleMonth.getFullYear()} onChange={(event) => setVisibleMonth(new Date(Number(event.target.value), visibleMonth.getMonth(), 1))}>
                {years.map((year) => <option value={year} key={year}>{year}</option>)}
              </select>
              <ChevronDown size={15} aria-hidden="true" />
            </label>
            <div className="add-menu-wrap">
              <button className="add-button" type="button" aria-haspopup="menu" aria-expanded={addMenuOpen} onClick={() => setAddMenuOpen((open) => !open)}><Plus size={16} /> Add</button>
              {addMenuOpen && <div className="add-menu" role="menu">
                <button type="button" role="menuitem" onClick={() => openEntry('receita')}>Nova receita</button>
                <button type="button" role="menuitem" onClick={() => openEntry('despesa')}>Nova despesa</button>
              </div>}
            </div>
            <button className="export-button" type="button" onClick={exportEntries}><Download size={15} aria-hidden="true" /><span>Exportar Excel</span></button>
          </div>
        </div>

        <div className="calendar-layout">
        <div className="calendar-card">
          <div className="month-toolbar">
            <div className="month-heading">
              <h2>{monthFormatter.format(visibleMonth)}</h2>
              <span className="month-year">{visibleMonth.getFullYear()}</span>
            </div>
            <div className="month-actions">
              <button className="today-button" onClick={() => setVisibleMonth(new Date(today.getFullYear(), today.getMonth(), 1))}>Hoje</button>
              <span className="action-divider" />
              <button className="nav-button" onClick={() => moveMonth(-1)} aria-label="Mês anterior"><ArrowLeft size={17} /></button>
              <button className="nav-button" onClick={() => moveMonth(1)} aria-label="Próximo mês"><ArrowRight size={17} /></button>
            </div>
          </div>

          <div className="calendar-grid" role="grid" aria-label={monthFormatter.format(visibleMonth)}>
            {weekdays.map((day) => <div className="weekday" role="columnheader" key={day}>{day}</div>)}
            {days.map((date) => {
              const inMonth = date.getMonth() === visibleMonth.getMonth()
              const isToday = date.toDateString() === today.toDateString()
              const dateKey = [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-')
              const dayEntries = entries.filter((entry) => entry.date === dateKey)
              return <div className={`day-cell${inMonth ? '' : ' outside-month'}${isToday ? ' is-today' : ''}`} role="gridcell" aria-label={fullDateFormatter.format(date)} key={date.toISOString()}>
                <span className="day-number">{date.getDate()}</span>
                {dayEntries.length > 0 && <div className="day-actions">
                  <button type="button" className="day-action edit" aria-label={'Editar lancamentos de ' + fullDateFormatter.format(date)} title="Editar" onClick={() => editDay(dateKey, dayEntries)}><Pencil size={12} /></button>
                  <button type="button" className="day-action delete" aria-label={'Excluir lancamentos de ' + fullDateFormatter.format(date)} title="Excluir" onClick={() => deleteDay(dateKey)}><Trash2 size={12} /></button>
                </div>}
                {isToday && <span className="today-label">Hoje</span>}
                {dayEntries.map((entry) => <span className={`entry-chip ${entry.kind}`} key={entry.id} title={`${entry.type} · ${entry.name} · ${brl.format(entry.amount)}`}><strong>{entry.kind === 'receita' ? '+' : '−'} {brl.format(entry.amount)}</strong><span>{entry.type} · {entry.name}</span></span>)}
              </div>
            })}
          </div>
        </div>
        <aside className="financial-sidebar" aria-label={'Recebimentos, pagamentos e saldo do m?s'}>
          <div className="side-summary-card receita"><span className="side-summary-label">Recebimentos</span><strong className="side-summary-value">+{brl.format(incomeTotal)}</strong><div className="category-breakdown">{incomeByType.map(({ type, total }) => <div className="category-row" key={type}><span>{type}</span><strong>+{brl.format(total)}</strong></div>)}</div></div>
          <div className="side-summary-card despesa"><span className="side-summary-label">Pagamentos</span><strong className="side-summary-value">&#8722;{brl.format(expenseTotal)}</strong><div className="category-breakdown">{expenseByType.map(({ type, total }) => <div className="category-row" key={type}><span>{type}</span><strong>&#8722;{brl.format(total)}</strong></div>)}</div></div>
          <div className="side-summary-card saldo"><span className="side-summary-label">Saldo do m&#234;s</span><strong className="side-summary-value">{brl.format(incomeTotal - expenseTotal)}</strong></div>
        </aside>
        </div>
        <p className="bottom-note">Um dia de cada vez. <span>Você está no controle.</span></p>
        <div className="save-data-row">
          <p className={"save-data-status " + saveStatus} role="status">{saveError || (saveStatus === "loading" ? "Carregando data.json..." : saveStatus === "saved" ? "Salvo em data.json" : saveStatus === "saving" ? "Salvando..." : "Alteracoes nao salvas")}</p>
          <button className="save-data-button" type="button" onClick={saveEntries} disabled={saveStatus === "loading" || saveStatus === "saving" || saveStatus === "error"}><Save size={16} aria-hidden="true" />{saveStatus === "saving" ? "Salvando..." : "Salvar"}</button>
        </div>
      </section>
      {editingDate && <div className="dialog-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setEditingDate(null) }}>
        <section className="entry-dialog" role="dialog" aria-modal="true" aria-labelledby="choose-entry-title">
          <header className="dialog-header"><div><p className="eyebrow">EDITAR DATA</p><h2 id="choose-entry-title">Escolha um lancamento</h2></div><button type="button" className="dialog-close" aria-label="Fechar" onClick={() => setEditingDate(null)}><X size={18} /></button></header>
          <div className="entry-choices">{entries.filter((entry) => entry.date === editingDate).map((entry) => <button type="button" className="entry-choice" key={entry.id} onClick={() => { setEditingDate(null); setEditingEntryId(entry.id); setEntryKind(entry.kind) }}><span>{entry.type} - {entry.name}</span><strong>{brl.format(entry.amount)}</strong></button>)}</div>
        </section>
      </div>}
      {entryKind && <div className="dialog-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) closeEntryDialog() }}>
        <section className="entry-dialog" role="dialog" aria-modal="true" aria-labelledby="entry-title" onKeyDown={(event) => { if (event.key === 'Escape') closeEntryDialog() }}>
          <header className="dialog-header"><div><p className="eyebrow">NOVO LANÇAMENTO</p><h2 id="entry-title">{editingEntryId !== null ? 'Editar lancamento' : `Nova ${entryKind}`}</h2></div><button type="button" className="dialog-close" aria-label="Fechar" onClick={closeEntryDialog}><X size={18} /></button></header>
          <form onSubmit={submitEntry}>
            <label className="form-field">Data<input name="date" type="date" min="2026-01-01" max="2050-12-31" required defaultValue={entryBeingEdited?.date ?? `${visibleMonth.getFullYear()}-${String(visibleMonth.getMonth() + 1).padStart(2, '0')}-01`} /></label>
            <label className="form-field">Tipo<select name="type" required defaultValue={entryBeingEdited?.type ?? ""}><option value="" disabled>Selecione uma categoria</option>{(entryKind === 'receita' ? incomeTypes : expenseTypes).map((type) => <option key={type}>{type}</option>)}</select></label>
            <label className="form-field">Nome<input name="name" type="text" required maxLength={60} placeholder="Ex.: João" defaultValue={entryBeingEdited?.name ?? ""} /></label>
            {entryKind === 'despesa' && editingEntryId === null && <label className="form-field">Quantidade de parcelas<input name="installments" type="number" min="1" max={maxInstallments} step="1" required defaultValue="1" /><span className="field-hint">{'O valor total ser\u00e1 dividido entre os meses.'}</span></label>}
            <label className="form-field">{entryKind === 'despesa' && editingEntryId === null ? 'Valor total' : 'Valor'}<input name="amount" type="number" min="0.01" step="0.01" required placeholder="0,00" defaultValue={entryBeingEdited?.amount ?? ''} /></label>
            <div className="dialog-actions"><button className="cancel-button" type="button" onClick={() => setEntryKind(null)}>Cancelar</button><button className={`submit-button ${entryKind}`} type="submit">{editingEntryId !== null ? 'Salvar alteracoes' : `Salvar ${entryKind}`}</button></div>
          </form>
        </section>
      </div>}
    </main>
  )
}

export default App
