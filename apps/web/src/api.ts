export type Health = { status: string; version: string; env: string }

const API_URL = import.meta.env.VITE_TRIARE_API_URL ?? 'http://localhost:8000'

export async function fetchHealth(): Promise<Health> {
  const res = await fetch(`${API_URL}/health`)
  if (!res.ok) throw new Error(`health ${res.status}`)
  return res.json()
}
