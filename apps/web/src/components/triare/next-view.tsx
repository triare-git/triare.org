import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'
import { stepDelay } from '@/lib/motion'
import { cn } from '@/lib/utils'
import { nextItems } from '@/sample/project'
import { CheckMark } from './check-mark'
import { RollingNumber } from './rolling-number'

type Phase = 'idle' | 'working' | 'done' | 'leaving'

const after: Partial<Record<Phase, { ms: number; to: Phase | 'next' }>> = {
  working: { ms: 700, to: 'done' },
  done: { ms: 520, to: 'leaving' },
  leaving: { ms: 180, to: 'next' },
}

/**
 * The phone view: one thing that needs you, with the facts to decide it.
 * Built on the Confirmation pattern (one item, one primary action).
 */
export function NextView() {
  const [index, setIndex] = useState(0)
  const [phase, setPhase] = useState<Phase>('idle')

  useEffect(() => {
    const step = after[phase]
    if (!step) return undefined
    const timer = setTimeout(() => {
      if (step.to === 'next') {
        setIndex((i) => i + 1)
        setPhase('idle')
      } else {
        setPhase(step.to)
      }
    }, stepDelay(step.ms))
    return () => clearTimeout(timer)
  }, [phase])

  const item = nextItems[index]
  const left = nextItems.length - index
  const upcoming = Math.min(left - 1, 2)

  return (
    <div className="flex flex-1 flex-col bg-gate text-gate-foreground [--background:var(--gate)] [--border:color-mix(in_oklch,var(--gate-foreground)_20%,transparent)] [--foreground:var(--gate-foreground)] [--muted-foreground:var(--gate-muted)] [--success:#8fd0a8]">
    <div className="mx-auto flex w-full max-w-md flex-1 flex-col px-4 pt-6 pb-28 lg:pb-10">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-2xl font-semibold tracking-[-0.02em]">{item ? 'One thing needs you' : 'All clear'}</h2>
        <p aria-live="polite" className="text-sm whitespace-nowrap text-muted-foreground">
          <RollingNumber value={left} className="font-medium text-foreground" /> left today
        </p>
      </div>
      {item ? (
        <div className="mt-5">
          <article
            key={item.id}
            aria-labelledby={`next-${item.id}`}
            className={cn(
              'relative z-10 flex flex-col gap-4 rounded-xl bg-bone p-5 text-bone-foreground',
              phase === 'leaving' ? 'animate-leave' : 'animate-enter',
            )}
          >
            <p className="text-sm text-[#596052]">{item.why}</p>
            <h3 id={`next-${item.id}`} className="text-2xl leading-tight font-semibold tracking-[-0.02em] text-balance">
              {item.title}
            </h3>
            <dl className="flex flex-col gap-2 border-t border-[#ddd5bd] pt-3 text-sm">
              {item.facts.map((f) => (
                <div key={f.label} className="grid grid-cols-[minmax(0,1fr)_auto] gap-3">
                  <dt className="text-[#3a4135]">{f.label}</dt>
                  <dd className="text-right font-mono tabular-nums">{f.value}</dd>
                </div>
              ))}
            </dl>
            <Button
              size="xl"
              disabled={phase !== 'idle'}
              onClick={() => setPhase('working')}
              className="mt-1 w-full bg-[#2e3a2a] text-[#f4f1e8] hover:bg-[#2e3a2a]/90 disabled:opacity-100"
            >
              {phase === 'working' ? <Spinner className="text-brass" /> : null}
              {phase === 'done' || phase === 'leaving' ? <CheckMark className="size-5 text-brass" /> : null}
              {phase === 'working' ? 'Working on it' : phase === 'idle' ? item.action : item.doneLabel}
            </Button>
            <Button
              variant="ghost"
              size="lg"
              disabled={phase !== 'idle'}
              onClick={() => setIndex(index + 1)}
              className="text-[#3a4135] hover:bg-black/5 hover:text-[#1e261b]"
            >
              Not now
            </Button>
          </article>
          {Array.from({ length: upcoming }, (_, i) => (
            <div
              key={i}
              aria-hidden="true"
              data-testid="upcoming-edge"
              className="h-2.5 rounded-b-xl bg-bone"
              style={{ marginInline: `${(i + 1) * 12}px`, opacity: i === 0 ? 0.55 : 0.3 }}
            />
          ))}
        </div>
      ) : (
        <div className="mt-8 flex animate-enter flex-col items-start gap-3">
          <CheckMark className="size-9 text-success" />
          <p className="text-lg font-medium">That&apos;s everything for today.</p>
          <p className="text-pretty text-muted-foreground">
            Wings keeps checking each change, and Triare tells you when something needs you.
          </p>
          <Button variant="outline" size="lg" onClick={() => setIndex(0)}>
            Replay the sample
          </Button>
        </div>
      )}
    </div>
    </div>
  )
}
