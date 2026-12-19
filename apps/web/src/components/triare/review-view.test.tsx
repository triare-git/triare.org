import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { failingProof, wingsChecks } from '@/sample/project'
import { ReviewView } from './review-view'

const gate = () => screen.getByRole('region', { name: /wings/i })
const press = (name: RegExp) => fireEvent.click(screen.getByRole('button', { name }))
/** Each step's timer starts after the last step renders, so advance one step at a time. */
const wait = (ms: number, steps = 1) => {
  for (let i = 0; i < steps; i++) act(() => vi.advanceTimersByTime(ms))
}

describe('ReviewView', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('blocks the merge with proof, takes the fix, and merges', () => {
    render(<ReviewView />)
    expect(screen.getByText("You can't see this page")).toBeInTheDocument()
    expect(within(gate()).getByText(/0/)).toBeInTheDocument()

    press(/run wings checks/i)
    expect(screen.getByRole('button', { name: /checking 1 of 8/i })).toBeDisabled()
    wait(260, 2)
    expect(screen.getByRole('button', { name: /checking 3 of 8/i })).toBeInTheDocument()
    wait(260, wingsChecks.length)

    expect(screen.getByRole('heading', { name: 'Wings stopped the merge' })).toBeInTheDocument()
    expect(screen.getByText(failingProof)).toBeInTheDocument()
    expect(within(gate()).getByText('blocking', { exact: false })).toBeInTheDocument()

    press(/ask claude code to fix it/i)
    expect(screen.getByText(/wings blocked the merge/i)).toBeInTheDocument()
    expect(screen.getByRole('status', { name: /rebuilding the preview/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /claude code is fixing it/i })).toBeDisabled()
    wait(700)
    expect(screen.getByText('Edited the bookings_admin_read policy')).toBeInTheDocument()
    wait(700)
    expect(screen.getByText(/admins can read every booking again/i)).toBeInTheDocument()
    expect(screen.getByText('Maya R.')).toBeInTheDocument()

    wait(260, wingsChecks.length)
    expect(screen.getByRole('heading', { name: 'Every check passed' })).toBeInTheDocument()
    expect(screen.queryByText(failingProof)).not.toBeInTheDocument()

    press(/merge to main/i)
    expect(screen.getByRole('button', { name: /merging/i })).toBeDisabled()
    wait(520)
    expect(screen.getByText('Merged to main')).toBeInTheDocument()
    expect(screen.getByText(/closes in an hour/i)).toBeInTheDocument()

    press(/replay the sample/i)
    expect(screen.getByRole('button', { name: /run wings checks/i })).toBeInTheDocument()
  })

  it('opens the plan and lists the changed files with their counts', () => {
    render(<ReviewView />)
    press(/planned 3 steps/i)
    expect(screen.getByText('Build the admin bookings page')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: '3 files changed' })).toBeInTheDocument()
    expect(screen.getByText('AdminBookings.tsx')).toBeInTheDocument()
    expect(screen.getByText('+118')).toBeInTheDocument()
    expect(screen.getByText('−6')).toBeInTheDocument()
  })
})
