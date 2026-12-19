import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { nextItems } from '@/sample/project'
import { NextView } from './next-view'

const press = (name: RegExp | string) => fireEvent.click(screen.getByRole('button', { name }))
/** Each step's timer starts after the last step renders, so advance one step at a time. */
const wait = (ms: number, steps = 1) => {
  for (let i = 0; i < steps; i++) act(() => vi.advanceTimersByTime(ms))
}

describe('NextView', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('shows one thing at a time and moves on once it is done', () => {
    render(<NextView />)
    expect(screen.getByRole('heading', { name: 'Merge the admin bookings fix' })).toBeInTheDocument()
    expect(screen.getByText(/left today/)).toHaveTextContent(`${nextItems.length} left today`)
    expect(screen.getAllByTestId('upcoming-edge')).toHaveLength(2)

    press('Merge to main')
    expect(screen.getByRole('button', { name: /working on it/i })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Not now' })).toBeDisabled()
    wait(700)
    expect(screen.getByRole('button', { name: 'Merged' })).toBeInTheDocument()
    wait(520)
    expect(screen.getByRole('button', { name: 'Merged' })).toBeInTheDocument()
    wait(180)
    expect(screen.getByRole('heading', { name: /waitlist email/i })).toBeInTheDocument()
    expect(screen.getAllByTestId('upcoming-edge')).toHaveLength(1)
    expect(screen.getByText(/left today/)).toHaveTextContent('2 left today')

    press('Not now')
    expect(screen.getByRole('heading', { name: /new checkout/i })).toBeInTheDocument()
    expect(screen.queryByTestId('upcoming-edge')).not.toBeInTheDocument()

    press('Not now')
    expect(screen.getByText(/everything for today/i)).toBeInTheDocument()
    press(/replay the sample/i)
    expect(screen.getByRole('heading', { name: 'Merge the admin bookings fix' })).toBeInTheDocument()
  })
})
