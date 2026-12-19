import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { failingCheck, fixSteps, wingsChecks } from '@/sample/project'
import { checkStatus, gateReducer, type GateState, initialGate, useGate } from './use-gate'

const total = wingsChecks.length
const at = (s: Partial<GateState>): GateState => ({ ...initialGate, ...s })

describe('gateReducer', () => {
  it('ignores actions that do not fit the current phase', () => {
    for (const type of ['tick', 'fix', 'fixTick', 'merge', 'merged'] as const) {
      expect(gateReducer(initialGate, { type })).toBe(initialGate)
    }
    const checking = at({ phase: 'checking' })
    expect(gateReducer(checking, { type: 'run' })).toBe(checking)
  })

  it('blocks after the first round and passes after the second', () => {
    expect(gateReducer(at({ phase: 'checking', done: total - 1 }), { type: 'tick' }).phase).toBe('blocked')
    expect(gateReducer(at({ phase: 'checking', round: 2, done: total - 1 }), { type: 'tick' }).phase).toBe('passed')
  })

  it('reruns the checks once every fix step is done', () => {
    const last = gateReducer(at({ phase: 'fixing', fixed: fixSteps.length - 1 }), { type: 'fixTick' })
    expect(last).toMatchObject({ phase: 'checking', round: 2, done: 0 })
  })

  it('goes back to the start on reset', () => {
    expect(gateReducer(at({ phase: 'merged', round: 2 }), { type: 'reset' })).toBe(initialGate)
  })
})

describe('checkStatus', () => {
  it('shows each check as pending, running, passed or failed', () => {
    expect(checkStatus(initialGate, 0)).toBe('pending')
    const checking = at({ phase: 'checking', done: failingCheck + 1 })
    expect(checkStatus(checking, 0)).toBe('passed')
    expect(checkStatus(checking, failingCheck)).toBe('failed')
    expect(checkStatus(checking, failingCheck + 1)).toBe('running')
    expect(checkStatus(checking, failingCheck + 2)).toBe('pending')
    expect(checkStatus(at({ phase: 'fixing' }), failingCheck)).toBe('failed')
    expect(checkStatus(at({ phase: 'fixing' }), 0)).toBe('passed')
    expect(checkStatus(at({ phase: 'passed', round: 2, done: total }), failingCheck)).toBe('passed')
  })
})

const wait = (ms: number, steps = 1) => {
  for (let i = 0; i < steps; i++) act(() => vi.advanceTimersByTime(ms))
}

describe('useGate', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('runs the whole sample from first check to merge', () => {
    const { result } = renderHook(() => useGate())
    act(() => result.current.dispatch({ type: 'run' }))
    wait(260, total)
    expect(result.current.state.phase).toBe('blocked')
    act(() => result.current.dispatch({ type: 'fix' }))
    wait(700, fixSteps.length)
    expect(result.current.state).toMatchObject({ phase: 'checking', round: 2 })
    wait(260, total)
    expect(result.current.state.phase).toBe('passed')
    act(() => result.current.dispatch({ type: 'merge' }))
    wait(520)
    expect(result.current.state.phase).toBe('merged')
  })
})
