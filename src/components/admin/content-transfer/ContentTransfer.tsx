'use client'

import { Button } from '@payloadcms/ui'
import { useState } from 'react'

type Counts = { created: number; updated: number; skipped: number; failed: number }
type Result = {
  ok: boolean
  applied: boolean
  summary: Record<string, Counts>
  overwrites: number
  error?: string
  source?: { site: unknown; exportedAt: unknown }
}

const LABELS: Record<string, string> = {
  media: 'Images',
  products: 'Products',
  gallery: 'Gallery',
  testimonials: 'Testimonials',
  'site-settings': 'Site settings',
  'page-images': 'Page images',
}

async function errorOf(res: Response) {
  const body = await res.json().catch(() => null)
  return body?.error ?? `Request failed (${res.status}).`
}

function Summary({ result, applied }: { result: Result; applied: boolean }) {
  const rows = Object.entries(result.summary)
  if (!rows.length) return null
  return (
    <table className="gf-transfer__table">
      <thead>
        <tr>
          <th />
          <th>{applied ? 'Imported' : 'New'}</th>
          <th>Updated</th>
          <th>Skipped (unchanged)</th>
          <th>Failed</th>
        </tr>
      </thead>
      <tbody>
        {rows.map(([slug, c]) => (
          <tr key={slug}>
            <td>{LABELS[slug] ?? slug}</td>
            <td>{c.created}</td>
            <td>{c.updated}</td>
            <td>{c.skipped}</td>
            <td>{c.failed}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

export function ContentTransfer({ apiBase }: { apiBase: string }) {
  const [exporting, setExporting] = useState(false)
  const [exportError, setExportError] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [busy, setBusy] = useState<'' | 'checking' | 'importing'>('')
  const [preview, setPreview] = useState<Result | null>(null)
  const [result, setResult] = useState<Result | null>(null)
  const [error, setError] = useState('')

  async function exportContent() {
    setExporting(true)
    setExportError('')
    try {
      const res = await fetch(`${apiBase}/export`, { credentials: 'include' })
      if (!res.ok) throw new Error(await errorOf(res))
      const name = /filename="([^"]+)"/.exec(res.headers.get('Content-Disposition') ?? '')?.[1] ?? 'golden-farms-content.zip'
      const url = URL.createObjectURL(await res.blob())
      const a = document.createElement('a')
      a.href = url
      a.download = name
      a.click()
      setTimeout(() => URL.revokeObjectURL(url), 60_000)
    } catch (e) {
      setExportError((e as Error).message)
    } finally {
      setExporting(false)
    }
  }

  async function send(mode: 'preview' | 'apply'): Promise<Result> {
    const res = await fetch(`${apiBase}/import?mode=${mode}`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/zip' },
      body: file,
    })
    const body = (await res.json().catch(() => null)) as Result | null
    if (!body) throw new Error(`Request failed (${res.status}).`)
    return body
  }

  // Step 1: check the ZIP and show what would change, with the overwrite warning.
  async function checkImport() {
    if (!file) return
    setBusy('checking')
    setError('')
    setResult(null)
    setPreview(null)
    try {
      const r = await send('preview')
      if (r.ok) setPreview(r)
      else setError(r.error ?? 'The file could not be checked.')
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setBusy('')
    }
  }

  // Step 2: after confirmation, import.
  async function runImport() {
    setBusy('importing')
    setError('')
    try {
      const r = await send('apply')
      setPreview(null)
      setResult(r)
      if (!r.ok) setError(r.error ?? 'The import failed.')
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setBusy('')
    }
  }

  return (
    <div className="gf-transfer">
      <h1>Content Transfer</h1>
      <p className="gf-transfer__lead">
        Move website content between Golden Farms sites, for example from development to production. Enquiries and
        user accounts are never included.
      </p>

      <section className="gf-transfer__card">
        <h2>Export Content</h2>
        <p>
          Downloads one ZIP with all products, gallery items, testimonials, site settings, page images and every image
          they use.
        </p>
        <Button buttonStyle="primary" disabled={exporting} onClick={exportContent}>
          {exporting ? 'Preparing export…' : 'Export Content'}
        </Button>
        {exportError && <p className="gf-transfer__error">{exportError}</p>}
      </section>

      <section className="gf-transfer__card">
        <h2>Import Content</h2>
        <p>
          Choose a ZIP made with Export Content. Records are added or updated; nothing is deleted, and records that are
          already identical are skipped.
        </p>
        <input
          accept=".zip,application/zip"
          disabled={Boolean(busy)}
          onChange={(e) => {
            setFile(e.target.files?.[0] ?? null)
            setPreview(null)
            setResult(null)
            setError('')
          }}
          type="file"
        />
        <div className="gf-transfer__actions">
          <Button buttonStyle="primary" disabled={!file || Boolean(busy) || Boolean(preview)} onClick={checkImport}>
            {busy === 'checking' ? 'Checking file…' : 'Import Content'}
          </Button>
        </div>

        {preview && (
          <div className="gf-transfer__confirm" role="alertdialog" aria-label="Confirm import">
            <p>
              <strong>Confirm import</strong> — export from {String(preview.source?.site ?? 'unknown site')}, made{' '}
              {String(preview.source?.exportedAt ?? 'at an unknown time')}.
            </p>
            <Summary result={preview} applied={false} />
            {preview.overwrites > 0 ? (
              <p className="gf-transfer__warning">
                Warning: {preview.overwrites} existing record{preview.overwrites === 1 ? '' : 's'} on this site will be
                overwritten with the version in the ZIP.
              </p>
            ) : (
              <p>No existing content will be overwritten.</p>
            )}
            <div className="gf-transfer__actions">
              <Button buttonStyle="primary" disabled={Boolean(busy)} onClick={runImport}>
                {busy === 'importing' ? 'Importing…' : 'Yes, import'}
              </Button>
              <Button buttonStyle="secondary" disabled={Boolean(busy)} onClick={() => setPreview(null)}>
                Cancel
              </Button>
            </div>
          </div>
        )}

        {error && <p className="gf-transfer__error">{error}</p>}
        {result?.ok && (
          <div className="gf-transfer__done">
            <p>
              <strong>Import complete.</strong>
            </p>
            <Summary result={result} applied />
          </div>
        )}
      </section>
    </div>
  )
}
