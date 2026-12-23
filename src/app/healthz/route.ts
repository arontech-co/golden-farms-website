import { getPayloadClient } from '@/lib/payload'

/**
 * Liveness + database check for uptime monitors and load balancers.
 * Returns 200 when the app can query PostgreSQL, 503 otherwise. Exposes no data.
 */
export async function GET() {
  try {
    const payload = await getPayloadClient()
    await payload.find({ collection: 'products', limit: 1, depth: 0, pagination: false, overrideAccess: false })
    return Response.json({ status: 'ok' }, { headers: { 'Cache-Control': 'no-store' } })
  } catch {
    return Response.json({ status: 'unavailable' }, { status: 503, headers: { 'Cache-Control': 'no-store' } })
  }
}
