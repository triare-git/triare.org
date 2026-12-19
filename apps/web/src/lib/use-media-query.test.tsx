import { act, renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { setMedia } from '../test-setup'
import { useMediaQuery } from './use-media-query'

describe('useMediaQuery', () => {
  it('follows the query as the screen changes', () => {
    const { result, unmount } = renderHook(() => useMediaQuery('(min-width: 1024px)'))
    expect(result.current).toBe(false)
    act(() => setMedia('(min-width: 1024px)', true))
    expect(result.current).toBe(true)
    unmount()
    act(() => setMedia('(min-width: 1024px)', false))
  })
})
