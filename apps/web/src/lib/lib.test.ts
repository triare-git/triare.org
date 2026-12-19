import { describe, expect, it } from 'vitest'
import { setMedia } from '../test-setup'
import { buildTree } from './file-tree'
import { prefersReducedMotion, stepDelay } from './motion'
import { dayToPercent } from './ruler'
import { at, cn } from './utils'

describe('cn', () => {
  it('joins classes and lets the later Tailwind class win', () => {
    expect(cn('px-2 text-sm', false, 'px-4')).toBe('text-sm px-4')
  })
})

describe('at', () => {
  it('returns the item at an index', () => {
    expect(at(['a', 'b'], 1)).toBe('b')
  })
  it('throws when the index is empty', () => {
    expect(() => at(['a'], 3)).toThrow(RangeError)
  })
})

describe('motion', () => {
  it('waits the full time when motion is allowed', () => {
    expect(prefersReducedMotion()).toBe(false)
    expect(stepDelay(260)).toBe(260)
  })
  it('skips the wait under reduced motion', () => {
    setMedia('(prefers-reduced-motion: reduce)', true)
    expect(prefersReducedMotion()).toBe(true)
    expect(stepDelay(260)).toBe(0)
  })
})

describe('dayToPercent', () => {
  it('places the first and last day at the ends of the ruler', () => {
    expect(dayToPercent(1)).toBe(0)
    expect(dayToPercent(20)).toBe(100)
  })
})

describe('buildTree', () => {
  it('nests files under shared folders in the order they come', () => {
    const tree = buildTree([
      { path: 'src/pages/A.tsx', added: 1, removed: 0 },
      { path: 'src/lib/b.ts', added: 2, removed: 1 },
      { path: 'README.md', added: 3, removed: 0 },
    ])
    expect(tree.map((n) => n.name)).toEqual(['src', 'README.md'])
    const src = tree[0]
    expect(src?.type).toBe('folder')
    if (src?.type !== 'folder') return
    expect(src.children.map((n) => n.path)).toEqual(['src/pages', 'src/lib'])
  })
})
