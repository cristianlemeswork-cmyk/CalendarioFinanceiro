import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { readFile, rename, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { fileURLToPath, URL } from 'node:url'
import { defineConfig, type Connect, type Plugin } from 'vite'

type SavedEntry = {
  id: number
  kind: 'receita' | 'despesa'
  date: string
  type: string
  name: string
  amount: number
}

const dataFile = resolve(process.cwd(), 'data.json')

function isSavedEntry(value: unknown): value is SavedEntry {
  if (typeof value !== 'object' || value === null) return false
  const entry = value as Record<string, unknown>
  return typeof entry.id === 'number'
    && (entry.kind === 'receita' || entry.kind === 'despesa')
    && typeof entry.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(entry.date)
    && typeof entry.type === 'string'
    && typeof entry.name === 'string'
    && typeof entry.amount === 'number' && Number.isFinite(entry.amount) && entry.amount >= 0
}

const entriesMiddleware: Connect.NextHandleFunction = async (req, res, next) => {
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.setHeader('Cache-Control', 'no-store')

  if (req.method === 'GET') {
    try {
      res.end(await readFile(dataFile, 'utf8'))
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
        res.end('[]')
        return
      }
      next(error)
    }
    return
  }

  if (req.method !== 'POST') {
    res.statusCode = 405
    res.end(JSON.stringify({ error: 'Method not allowed' }))
    return
  }

  try {
    req.setEncoding('utf8')
    let body = ''
    for await (const chunk of req) {
      body += chunk
      if (Buffer.byteLength(body, 'utf8') > 5_000_000) {
        res.statusCode = 413
        res.end(JSON.stringify({ error: 'JSON file is too large' }))
        return
      }
    }

    let payload: unknown
    try {
      payload = JSON.parse(body)
    } catch {
      res.statusCode = 400
      res.end(JSON.stringify({ error: 'Invalid JSON' }))
      return
    }

    if (!Array.isArray(payload) || !payload.every(isSavedEntry)) {
      res.statusCode = 400
      res.end(JSON.stringify({ error: 'Invalid entries data' }))
      return
    }

    const tempFile = dataFile + '.tmp'
    await writeFile(tempFile, JSON.stringify(payload, null, 2) + '\n', 'utf8')
    await rename(tempFile, dataFile)
    res.end(JSON.stringify({ saved: payload.length }))
  } catch (error) {
    next(error)
  }
}

function jsonFilePlugin(): Plugin {
  return {
    name: 'local-json-file',
    configureServer(server) {
      server.middlewares.use('/api/entries', entriesMiddleware)
    },
    configurePreviewServer(server) {
      server.middlewares.use('/api/entries', entriesMiddleware)
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), jsonFilePlugin()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
})
