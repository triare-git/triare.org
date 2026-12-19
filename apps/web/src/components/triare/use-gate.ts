import { useEffect, useReducer } from 'react'
import { stepDelay } from '@/lib/motion'
import { failingCheck, fixSteps, wingsChecks } from '@/sample/project'

export type GatePhase = 'ready' | 'checking' | 'blocked' | 'fixing' | 'passed' | 'merging' | 'merged'

export type GateState = {
  phase: GatePhase
  /** 1 is the first run, 2 the run after Claude Code's fix. */
  round: 1 | 2
  /** Checks finished in this round. */
  done: number
  /** Fix steps finished. */
  fixed: number
}

export type GateAction =
  | { type: 'run' }
  | { type: 'tick' }
  | { type: 'fix' }
  | { type: 'fixTick' }
  | { type: 'merge' }
  | { type: 'merged' }
  | { type: 'reset' }

export const initialGate: GateState = { phase: 'ready', round: 1, done: 0, fixed: 0 }

const total = wingsChecks.length

export function gateReducer(state: GateState, action: GateAction): GateState {
  switch (action.type) {
    case 'run':
      return state.phase === 'ready' ? { ...state, phase: 'checking', done: 0 } : state
    case 'tick': {
      if (state.phase !== 'checking') return state
      const done = state.done + 1
      if (done < total) return { ...state, done }
      return { ...state, done, phase: state.round === 1 ? 'blocked' : 'passed' }
    }
    case 'fix':
      return state.phase === 'blocked' ? { ...state, phase: 'fixing', fixed: 0 } : state
    case 'fixTick': {
      if (state.phase !== 'fixing') return state
      const fixed = state.fixed + 1
      if (fixed < fixSteps.length) return { ...state, fixed }
      return { ...state, fixed, phase: 'checking', round: 2, done: 0 }
    }
    case 'merge':
      return state.phase === 'passed' ? { ...state, phase: 'merging' } : state
    case 'merged':
      return state.phase === 'merging' ? { ...state, phase: 'merged' } : state
    case 'reset':
      return initialGate
  }
}

export type CheckStatus = 'pending' | 'running' | 'passed' | 'failed'

export function checkStatus(state: GateState, index: number): CheckStatus {
  if (state.phase === 'ready') return 'pending'
  if (state.phase === 'fixing') return index === failingCheck ? 'failed' : 'passed'
  if (index < state.done) return state.round === 1 && index === failingCheck ? 'failed' : 'passed'
  if (index === state.done && state.phase === 'checking') return 'running'
  return 'pending'
}

/** The check timings make the work visible one check at a time. */
const timings: Partial<Record<GatePhase, { ms: number; action: GateAction }>> = {
  checking: { ms: 260, action: { type: 'tick' } },
  fixing: { ms: 700, action: { type: 'fixTick' } },
  merging: { ms: 520, action: { type: 'merged' } },
}

export function useGate() {
  const [state, dispatch] = useReducer(gateReducer, initialGate)

  useEffect(() => {
    const timing = timings[state.phase]
    if (!timing) return undefined
    const timer = setTimeout(() => dispatch(timing.action), stepDelay(timing.ms))
    return () => clearTimeout(timer)
  }, [state])

  return { state, dispatch }
}
