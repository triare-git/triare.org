import { render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import App from './App'

afterEach(() => vi.restoreAllMocks())

describe('App', () => {
  it('shows the headline and the API status', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ status: 'ok', version: '0.1.0', env: 'test' })),
    )
    render(<App />)
    expect(screen.getByText(/ship it securely/i)).toBeInTheDocument()
    expect(await screen.findByText('API ok · v0.1.0')).toBeInTheDocument()
  })

  it('says when the API is unreachable', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('down'))
    render(<App />)
    expect(await screen.findByText('API unreachable')).toBeInTheDocument()
  })
})
