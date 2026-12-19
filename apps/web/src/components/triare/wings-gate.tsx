import { CircleIcon, ShieldCheckIcon, XIcon } from 'lucide-react'
import type { Dispatch, ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { CodeBlock, CodeBlockContent } from '@/components/ui/code-block'
import { Spinner } from '@/components/ui/spinner'
import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from '@/components/ui/trace'
import { cn } from '@/lib/utils'
import { failingProof, sampleProject, wingsChecks } from '@/sample/project'
import { CheckMark } from './check-mark'
import { RollingNumber } from './rolling-number'
import { type CheckStatus, checkStatus, type GateAction, type GateState } from './use-gate'

const statusIcon: Record<CheckStatus, ReactNode> = {
  pending: <CircleIcon className="size-3 opacity-60" />,
  running: <Spinner className="text-brass" />,
  passed: <CheckMark className="text-success" />,
  failed: <XIcon className="text-destructive" />,
}

function CheckRow({ title, status, shake }: { title: string; status: CheckStatus; shake: boolean }) {
  const line = (
    <TraceLine status={status === 'failed' ? 'error' : status === 'pending' ? 'pending' : undefined}>
      <TraceIcon>{statusIcon[status]}</TraceIcon>
      <TraceTitle className={cn(status === 'passed' && 'text-foreground')}>{title}</TraceTitle>
    </TraceLine>
  )
  if (status !== 'failed') return <div data-status={status}>{line}</div>
  return (
    <div data-status={status} className={cn(shake && 'animate-shake')}>
      <TraceCollapsible defaultOpen>
        <TraceCollapsibleTrigger>{line}</TraceCollapsibleTrigger>
        <TraceCollapsibleContent className="pt-2">
          <CodeBlock size="sm" variant="destructive">
            <CodeBlockContent wrap>{failingProof}</CodeBlockContent>
          </CodeBlock>
        </TraceCollapsibleContent>
      </TraceCollapsible>
    </div>
  )
}

function Summary({ state }: { state: GateState }) {
  const statuses = wingsChecks.map((_, i) => checkStatus(state, i))
  const passed = statuses.filter((s) => s === 'passed').length
  const failed = statuses.filter((s) => s === 'failed').length
  return (
    <p className="text-sm text-gate-muted">
      <RollingNumber value={passed} className="font-medium text-gate-foreground" /> of {wingsChecks.length}{' '}
      passed
      {failed > 0 ? (
        <>
          , <RollingNumber value={failed} className="font-medium text-destructive" /> blocking
        </>
      ) : null}
    </p>
  )
}

function GateButton({ state, dispatch }: { state: GateState; dispatch: Dispatch<GateAction> }) {
  const bone = 'w-full bg-bone text-bone-foreground hover:bg-bone/90'
  switch (state.phase) {
    case 'ready':
      return (
        <Button size="xl" className={bone} onClick={() => dispatch({ type: 'run' })}>
          Run Wings checks
        </Button>
      )
    case 'checking': {
      const current = Math.min(state.done + 1, wingsChecks.length)
      return (
        <Button size="xl" disabled className={cn(bone, 'relative overflow-hidden disabled:opacity-100')}>
          <span
            aria-hidden="true"
            className="absolute inset-y-0 left-0 bg-brass/30 transition-[width] duration-200 ease-out"
            style={{ width: `${(state.done / wingsChecks.length) * 100}%` }}
          />
          <Spinner className="relative" />
          <span className="relative tabular-nums">
            Checking {current} of {wingsChecks.length}
          </span>
        </Button>
      )
    }
    case 'blocked':
      return (
        <Button size="xl" className={bone} onClick={() => dispatch({ type: 'fix' })}>
          Ask Claude Code to fix it
        </Button>
      )
    case 'fixing':
      return (
        <Button size="xl" disabled className={cn(bone, 'disabled:opacity-100')}>
          <Spinner />
          Claude Code is fixing it
        </Button>
      )
    case 'passed':
      return (
        <Button size="xl" className={bone} onClick={() => dispatch({ type: 'merge' })}>
          Merge to main
        </Button>
      )
    case 'merging':
      return (
        <Button size="xl" disabled className={cn(bone, 'disabled:opacity-100')}>
          <Spinner />
          Merging
        </Button>
      )
    case 'merged':
      return (
        <div className="flex flex-col gap-3">
          <p className="flex items-center gap-2 text-base font-medium text-gate-foreground">
            <CheckMark className="size-5 text-success" />
            Merged to main
          </p>
          <Button
            variant="ghost"
            className="self-start text-gate-muted hover:bg-white/10 hover:text-gate-foreground"
            onClick={() => dispatch({ type: 'reset' })}
          >
            Replay the sample
          </Button>
        </div>
      )
  }
}

const headline: Record<GateState['phase'], string> = {
  ready: 'Wings checks this change before it can merge',
  checking: 'Wings is checking the change',
  blocked: 'Wings stopped the merge',
  fixing: 'Wings is waiting on the fix',
  passed: 'Every check passed',
  merging: 'Every check passed',
  merged: 'This change is on main',
}

export function WingsGate({ state, dispatch }: { state: GateState; dispatch: Dispatch<GateAction> }) {
  return (
    <section
      aria-labelledby="gate-title"
      className="flex flex-col gap-6 bg-gate px-5 py-6 text-gate-foreground [--destructive:#f0907a] [--foreground:var(--gate-foreground)] [--muted-foreground:var(--gate-muted)] [--success:#8fd0a8] sm:px-7 lg:min-h-full"
    >
      <div className="flex flex-col gap-2">
        <p className="flex items-center gap-2 text-sm text-gate-muted">
          <ShieldCheckIcon aria-hidden="true" className="size-4" />
          Wings, preview {sampleProject.preview}
        </p>
        <h2 id="gate-title" className="text-2xl font-semibold tracking-[-0.02em] text-balance">
          {headline[state.phase]}
        </h2>
        <Summary state={state} />
      </div>
      <Trace aria-label="Wings checks" className="gap-3">
        {wingsChecks.map((check, i) => (
          <CheckRow
            key={`${check.id}-${state.round}`}
            title={check.title}
            status={checkStatus(state, i)}
            shake={state.phase === 'blocked'}
          />
        ))}
      </Trace>
      <div aria-live="polite" className="mt-auto flex flex-col gap-3">
        <GateButton state={state} dispatch={dispatch} />
        {state.phase === 'merged' ? (
          <p className="text-sm text-gate-muted">Preview {sampleProject.preview} closes in an hour.</p>
        ) : null}
      </div>
    </section>
  )
}
