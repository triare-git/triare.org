export type Health = { status: string; version: string; env: string }

const API_URL: string = import.meta.env['VITE_TRIARE_API_URL'] ?? 'http://localhost:8000'

function isHealth(value: unknown): value is Health {
  if (typeof value !== 'object' || value === null) return false
  const v = value as Record<string, unknown>
  return typeof v['status'] === 'string' && typeof v['version'] === 'string' && typeof v['env'] === 'string'
}

export async function fetchHealth(): Promise<Health> {
  const res = await fetch(`${API_URL}/health`)
  if (!res.ok) throw new Error(`health ${res.status}`)
  const body: unknown = await res.json()
  if (!isHealth(body)) throw new Error('unexpected health response')
  return body
}
