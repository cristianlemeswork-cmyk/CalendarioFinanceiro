import type { FormEvent } from 'react'
import { X } from 'lucide-react'
import { CURRENCY_FORMATTER, ENTRY_TYPES, MAX_YEAR, MIN_YEAR } from '../constants/finance'
import type { Entry, EntryKind } from '../types/entry'

type EntryDialogsProps = {
  entries: Entry[]
  editingDate: string | null
  entryKind: EntryKind | null
  entryBeingEdited: Entry | undefined
  visibleMonth: Date
  maxInstallments: number
  onSelectEntry: (entry: Entry) => void
  onCloseEditDate: () => void
  onCloseEntry: () => void
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
}

export function EntryDialogs({
  entries,
  editingDate,
  entryKind,
  entryBeingEdited,
  visibleMonth,
  maxInstallments,
  onSelectEntry,
  onCloseEditDate,
  onCloseEntry,
  onSubmit,
}: EntryDialogsProps) {
  return (
    <>
      {editingDate && <div className="dialog-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onCloseEditDate() }}>
        <section className="entry-dialog" role="dialog" aria-modal="true" aria-labelledby="choose-entry-title">
          <header className="dialog-header">
            <div><p className="eyebrow">EDITAR DATA</p><h2 id="choose-entry-title">Escolha um lan&ccedil;amento</h2></div>
            <button type="button" className="dialog-close" aria-label="Fechar" onClick={onCloseEditDate}><X size={18} /></button>
          </header>
          <div className="entry-choices">
            {entries.filter((entry) => entry.date === editingDate).map((entry) => (
              <button type="button" className="entry-choice" key={entry.id} onClick={() => onSelectEntry(entry)}>
                <span>{entry.type + ' - ' + entry.name}</span>
                <strong>{CURRENCY_FORMATTER.format(entry.amount)}</strong>
              </button>
            ))}
          </div>
        </section>
      </div>}
      {entryKind && <div className="dialog-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onCloseEntry() }}>
        <section className="entry-dialog" role="dialog" aria-modal="true" aria-labelledby="entry-title" onKeyDown={(event) => { if (event.key === 'Escape') onCloseEntry() }}>
          <header className="dialog-header">
            <div>
              <p className="eyebrow">NOVO LAN&Ccedil;AMENTO</p>
              <h2 id="entry-title">{entryBeingEdited ? 'Editar lan\u00e7amento' : 'Nova ' + entryKind}</h2>
            </div>
            <button type="button" className="dialog-close" aria-label="Fechar" onClick={onCloseEntry}><X size={18} /></button>
          </header>
          <form onSubmit={onSubmit}>
            <label className="form-field">Data
              <input
                name="date"
                type="date"
                min={MIN_YEAR + '-01-01'}
                max={MAX_YEAR + '-12-31'}
                required
                defaultValue={entryBeingEdited?.date ?? [visibleMonth.getFullYear(), String(visibleMonth.getMonth() + 1).padStart(2, '0'), '01'].join('-')}
              />
            </label>
            <label className="form-field">Tipo
              <select name="type" required defaultValue={entryBeingEdited?.type ?? ''}>
                <option value="" disabled>Selecione uma categoria</option>
                {ENTRY_TYPES[entryKind].map((type) => <option key={type}>{type}</option>)}
              </select>
            </label>
            <label className="form-field">Nome
              <input name="name" type="text" required maxLength={60} placeholder={'Ex.: Jo\u00e3o'} defaultValue={entryBeingEdited?.name ?? ''} />
            </label>
            {entryKind === 'despesa' && !entryBeingEdited && <label className="form-field">Quantidade de parcelas
              <input name="installments" type="number" min="1" max={maxInstallments} step="1" required defaultValue="1" />
              <span className="field-hint">{'O valor total ser\u00e1 dividido entre os meses.'}</span>
            </label>}
            <label className="form-field">{entryKind === 'despesa' && !entryBeingEdited ? 'Valor total' : 'Valor'}
              <input name="amount" type="number" min="0.01" step="0.01" required placeholder="0,00" defaultValue={entryBeingEdited?.amount ?? ''} />
            </label>
            <div className="dialog-actions">
              <button className="cancel-button" type="button" onClick={onCloseEntry}>Cancelar</button>
              <button className={'submit-button ' + entryKind} type="submit">{entryBeingEdited ? 'Salvar altera\u00e7\u00f5es' : 'Salvar ' + entryKind}</button>
            </div>
          </form>
        </section>
      </div>}
    </>
  )
}
