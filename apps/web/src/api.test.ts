import { describe, expect, it, vi } from 'vitest'
import { fetchHealth } from './api'

describe('fetchHealth', () => {
  it('calls the health endpoint and returns its body', async () => {
    const fetchMock = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(new Response(JSON.stringify({ status: 'ok', version: '0.1.0', env: 'test' })))
    await expect(fetchHealth()).resolves.toEqual({ status: 'ok', version: '0.1.0', env: 'test' })
    expect(fetchMock).toHaveBeenCalledWith('http://localhost:8000/health')
  })

  it('throws on a non-OK response', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('down', { status: 503 }))
    await expect(fetchHealth()).rejects.toThrow('health 503')
  })

  it('throws when the body is null', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('null'))
    await expect(fetchHealth()).rejects.toThrow('unexpected health response')
  })

  it('throws when the body is not a health response', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(JSON.stringify({ nope: true })))
    await expect(fetchHealth()).rejects.toThrow('unexpected health response')
  })
})
