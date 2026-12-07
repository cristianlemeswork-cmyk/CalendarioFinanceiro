import { useState } from 'react'
import { ChevronDown, Download, Plus, Save } from 'lucide-react'
import { MONTH_NAMES, YEARS } from '../constants/finance'
import type { EntryKind, SaveStatus } from '../types/entry'

type IntroActionsProps = {
  visibleMonth: Date
  saveStatus: SaveStatus
  saveError: string
  onMonthChange: (month: number) => void
  onYearChange: (year: number) => void
  onCreateEntry: (kind: EntryKind) => void
  onExport: () => void
  onSave: () => void
}

export function IntroActions({
  visibleMonth,
  saveStatus,
  saveError,
  onMonthChange,
  onYearChange,
  onCreateEntry,
  onExport,
  onSave,
}: IntroActionsProps) {
  const [addMenuOpen, setAddMenuOpen] = useState(false)

  const openEntry = (kind: EntryKind) => {
    setAddMenuOpen(false)
    onCreateEntry(kind)
  }

  return (
    <div className="intro-actions">
      <label className="month-select-wrap">
        <span className="sr-only">{'Selecionar m\u00eas'}</span>
        <select className="month-select" value={visibleMonth.getMonth()} onChange={(event) => onMonthChange(Number(event.target.value))}>
          {MONTH_NAMES.map((month, index) => <option value={index} key={month}>{month}</option>)}
        </select>
        <ChevronDown size={15} aria-hidden="true" />
      </label>
      <label className="year-select-wrap">
        <span className="sr-only">Selecionar ano</span>
        <select className="year-select" value={visibleMonth.getFullYear()} onChange={(event) => onYearChange(Number(event.target.value))}>
          {YEARS.map((year) => <option value={year} key={year}>{year}</option>)}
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
      <button className="export-button" type="button" onClick={onExport}><Download size={15} aria-hidden="true" /><span>Exportar Excel</span></button>
      <div className="save-control" title={saveError}>
        <span className={'save-data-status ' + saveStatus} role="status">{saveStatus === 'loading' ? 'Carregando JSON' : saveStatus === 'saved' ? 'Salvo' : saveStatus === 'saving' ? 'Salvando' : saveStatus === 'error' ? 'Erro' : 'Nao salvo'}</span>
        <button className="save-data-button" type="button" onClick={onSave} disabled={saveStatus === 'loading' || saveStatus === 'saving' || saveStatus === 'error'}><Save size={16} aria-hidden="true" />Salvar</button>
      </div>
    </div>
  )
}
