export type EntryKind = 'receita' | 'despesa'

export type Entry = {
  id: number
  kind: EntryKind
  date: string
  type: string
  name: string
  amount: number
}

export type SaveStatus = 'loading' | 'saved' | 'unsaved' | 'saving' | 'error'

export type CategoryTotal = {
  type: string
  total: number
}
