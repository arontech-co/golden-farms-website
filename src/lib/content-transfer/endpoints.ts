import type { Endpoint, PayloadRequest } from 'payload'

import { exportContent, importContent, MAX_UPLOAD_BYTES } from './transfer'

// One import at a time per app instance: each holds the whole ZIP in memory.
let importRunning = false

/** Signed-in CMS users only (every account in the `users` collection is a site administrator). */
const signedIn = (req: PayloadRequest) => Boolean(req.user && req.user.collection === 'users')
const fail = (error: string, status: number) => Response.json({ ok: false, error }, { status })

async function readBody(req: PayloadRequest): Promise<Buffer | null> {
  if (!req.body) return null
  const chunks: Buffer[] = []
  let size = 0
  for await (const chunk of req.body as unknown as AsyncIterable<Uint8Array>) {
    size += chunk.length
    if (size > MAX_UPLOAD_BYTES) throw new Error('The file is larger than 512 MB.')
    chunks.push(Buffer.from(chunk))
  }
  return Buffer.concat(chunks)
}

export const contentTransferEndpoints: Endpoint[] = [
  {
    path: '/content-transfer/export',
    method: 'get',
    handler: async (req) => {
      if (!signedIn(req)) return fail('Sign in to the CMS first.', 401)
      try {
        const { filename, zip } = await exportContent(req.payload)
        return new Response(new Uint8Array(zip), {
          headers: {
            'Content-Type': 'application/zip',
            'Content-Disposition': `attachment; filename="${filename}"`,
            'Cache-Control': 'no-store',
          },
        })
      } catch (e) {
        req.payload.logger.error({ err: e, msg: 'content export failed' })
        return fail((e as Error).message, 500)
      }
    },
  },
  {
    // ?mode=preview checks the ZIP and reports what would change; ?mode=apply imports it.
    path: '/content-transfer/import',
    method: 'post',
    handler: async (req) => {
      if (!signedIn(req)) return fail('Sign in to the CMS first.', 401)
      const apply = new URL(req.url ?? '', 'http://x').searchParams.get('mode') === 'apply'
      if (Number(req.headers.get('content-length')) > MAX_UPLOAD_BYTES) return fail('The file is larger than 512 MB.', 413)
      if (importRunning) return fail('Another import is running. Try again when it has finished.', 409)
      importRunning = true
      try {
        let zip: Buffer | null
        try {
          zip = await readBody(req)
        } catch (e) {
          return fail((e as Error).message, 413)
        }
        if (!zip?.length) return fail('Choose a ZIP file to import.', 400)
        const result = await importContent(req.payload, zip, req.user!, apply)
        if (!result.ok) req.payload.logger.warn({ msg: 'content import refused or failed', error: result.error })
        return Response.json(result, { status: result.ok ? 200 : 400 })
      } finally {
        importRunning = false
      }
    },
  },
]
