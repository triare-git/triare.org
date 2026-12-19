import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { timeline } from '@/sample/project'
import { TimelineView } from './timeline-view'

describe('TimelineView', () => {
  it('starts today and rewinds to any moment on the ruler', () => {
    render(<TimelineView />)
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent(/wings stopped a merge/i)
    expect(screen.getByRole('button', { name: 'Later' })).toBeDisabled()

    fireEvent.click(screen.getByRole('button', { name: /dec 9/i }))
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent(/repo connected/i)
    expect(screen.getByText('Dec 9, in the build stage')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /dec 9/i })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByText('Service key moved to the server')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Earlier' }))
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent(timeline[0]?.title ?? '')
    expect(screen.getByRole('button', { name: 'Earlier' })).toBeDisabled()

    fireEvent.click(screen.getByRole('button', { name: 'Later' }))
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent(/repo connected/i)
  })
})
