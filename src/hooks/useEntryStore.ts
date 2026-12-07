import { useEffect, useState } from 'react'
import type { Entry, SaveStatus } from '../types/entry'

export function useEntryStore() {
  const [entries, setEntries] = useState<Entry[]>([])
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('loading')
  const [saveError, setSaveError] = useState('')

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

    return () => {
      active = false
    }
  }, [])

  const markUnsaved = () => setSaveStatus('unsaved')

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

  return { entries, setEntries, saveStatus, saveError, markUnsaved, saveEntries }
}
