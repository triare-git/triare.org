import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

/*
 * jsdom has no matchMedia. This stand-in answers from a table that tests
 * can change, and tells listeners when a query's answer changes.
 */
type Listener = () => void
const answers = new Map<string, boolean>()
const listeners = new Map<string, Set<Listener>>()

export function setMedia(query: string, matches: boolean): void {
  answers.set(query, matches)
  for (const listener of listeners.get(query) ?? []) listener()
}

window.matchMedia = (query: string) =>
  ({
    get matches() {
      return answers.get(query) ?? false
    },
    media: query,
    addEventListener: (_type: string, listener: Listener) => {
      const set = listeners.get(query) ?? new Set<Listener>()
      set.add(listener)
      listeners.set(query, set)
    },
    removeEventListener: (_type: string, listener: Listener) => {
      listeners.get(query)?.delete(listener)
    },
  }) as unknown as MediaQueryList

afterEach(() => {
  cleanup()
  answers.clear()
  listeners.clear()
})
