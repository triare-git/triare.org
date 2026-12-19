import { LockIcon } from 'lucide-react'
import { sampleProject } from '@/sample/project'
import type { GateState } from './use-gate'

const bookings = [
  { who: 'Maya R.', what: 'Pottery, Sat 10:00' },
  { who: 'Jon T.', what: 'Wheel basics, Fri 18:30' },
  { who: 'Ana P.', what: 'Glazing, Thu 19:00' },
  { who: 'Sam K.', what: 'Pottery, Wed 17:00' },
]

function Rebuilding() {
  return (
    <div role="status" aria-label="Rebuilding the preview" className="flex flex-col gap-3 p-4">
      {bookings.map((b) => (
        <div key={b.who} className="h-10 animate-pulse rounded-md bg-muted motion-reduce:animate-none" />
      ))}
    </div>
  )
}

function Forbidden() {
  return (
    <div className="flex flex-col items-start gap-2 p-4 text-sm">
      <LockIcon aria-hidden="true" className="size-5 text-destructive" />
      <p className="font-medium">You can&apos;t see this page</p>
      <p className="text-muted-foreground">The server said 403, even though you&apos;re signed in as an admin.</p>
    </div>
  )
}

function Bookings() {
  return (
    <ul className="flex animate-enter flex-col divide-y">
      {bookings.map((b) => (
        <li key={b.who} className="flex justify-between gap-3 px-4 py-2.5 text-sm">
          <span className="font-medium">{b.who}</span>
          <span className="text-right text-muted-foreground tabular-nums">{b.what}</span>
        </li>
      ))}
    </ul>
  )
}

/** The sample app, as preview pr-14 shows it at each step of the gate. */
export function PreviewPane({ state }: { state: GateState }) {
  const body = state.phase === 'fixing' ? <Rebuilding /> : state.round === 2 ? <Bookings /> : <Forbidden />
  return (
    <section aria-labelledby="preview-title" className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="preview-title" className="text-sm font-medium">
          Preview {sampleProject.preview}
        </h2>
        <span className="font-mono text-xs text-muted-foreground">/admin/bookings</span>
      </div>
      <div className="overflow-hidden rounded-xl border bg-card">
        <p className="border-b px-4 py-2.5 text-sm font-semibold">All bookings</p>
        {body}
      </div>
    </section>
  )
}
