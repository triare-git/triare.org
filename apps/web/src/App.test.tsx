import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import App from './App'
import { setMedia } from './test-setup'

afterEach(() => vi.restoreAllMocks())

const healthy = () =>
  vi
    .spyOn(globalThis, 'fetch')
    .mockResolvedValue(new Response(JSON.stringify({ status: 'ok', version: '0.1.0', env: 'test' })))

describe('App', () => {
  it('opens on the one next thing on a phone', () => {
    healthy()
    render(<App />)
    expect(screen.getByRole('heading', { name: 'One thing needs you' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Next' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByText(/sample project/i)).toBeInTheDocument()
  })

  it('opens on the review with the Wings gate on a wide screen, and switches views', async () => {
    healthy()
    setMedia('(min-width: 1024px)', true)
    render(<App />)
    expect(screen.getByRole('region', { name: /wings/i })).toBeInTheDocument()
    expect(await screen.findByText('API ok, v0.1.0')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Timeline' }))
    expect(screen.getByRole('button', { name: 'Timeline' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByText('What changed')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Next' }))
    expect(screen.getByRole('heading', { name: 'One thing needs you' })).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Review' }))
    expect(screen.getByRole('region', { name: /wings/i })).toBeInTheDocument()
  })

  it('says when the API is unreachable', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('down'))
    render(<App />)
    expect(screen.getByText('Checking the API')).toBeInTheDocument()
    expect(await screen.findByText('API unreachable')).toBeInTheDocument()
  })
})
