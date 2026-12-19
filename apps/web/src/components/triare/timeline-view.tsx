import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { dayToPercent } from '@/lib/ruler'
import { at, cn } from '@/lib/utils'
import { rulerDays, stageStarts, timeline } from '@/sample/project'
import { RollingNumber } from './rolling-number'

function Ruler({ selected, onSelect }: { selected: number; onSelect: (index: number) => void }) {
  const current = at(timeline, selected)
  return (
    <div className="bg-muted px-5 pt-7 pb-4 sm:px-7">
      <div className="relative h-24">
        <div aria-hidden="true" className="absolute inset-x-0 top-10 h-0.5 bg-foreground" />
        {stageStarts.map((s, i) => {
          const next = stageStarts[i + 1]
          const end = next ? dayToPercent(next.day) : 100
          const start = dayToPercent(s.day)
          return (
            <span
              key={s.stage}
              className={cn(
                'absolute top-13 border-l border-input pl-2 text-sm text-muted-foreground',
                current.stage === s.stage && 'font-medium text-foreground',
              )}
              style={{ left: `${start}%`, width: `${end - start}%` }}
            >
              {s.stage}
            </span>
          )
        })}
        <div
          aria-hidden="true"
          className="absolute top-0 bottom-5 w-0.5 bg-brass transition-[left] duration-300 ease-out"
          style={{ left: `${dayToPercent(current.day)}%` }}
        />
        {timeline.map((event, i) => (
          <button
            key={event.id}
            type="button"
            aria-label={`${event.date}: ${event.title}`}
            aria-pressed={i === selected}
            onClick={() => onSelect(i)}
            className="group absolute top-[18px] -ml-[22px] flex size-11 cursor-pointer items-center justify-center rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            style={{ left: `${dayToPercent(event.day)}%` }}
          >
            <span
              className={cn(
                'block rounded-full border-2 border-foreground transition-transform duration-150 ease-out group-hover:scale-110 group-active:scale-95',
                i === selected ? 'size-5 bg-brass' : i < selected ? 'size-3.5 bg-foreground' : 'size-3.5 bg-background',
              )}
            />
          </button>
        ))}
      </div>
      <div className="flex justify-between font-mono text-xs text-muted-foreground tabular-nums">
        <span>Dec {rulerDays.first}</span>
        <span>Dec {rulerDays.last}</span>
      </div>
    </div>
  )
}

function Count({ value, label, tone }: { value: number; label: string; tone: string }) {
  return (
    <div className="flex flex-col">
      <RollingNumber value={value} className={cn('text-4xl leading-none font-semibold', tone)} />
      <span className="mt-1 text-sm text-muted-foreground">{label}</span>
    </div>
  )
}

/** The project's life as a ruler. Tap a moment to see the project as it was. */
export function TimelineView() {
  const [selected, setSelected] = useState(timeline.length - 1)
  const event = at(timeline, selected)
  return (
    <div className="flex flex-1 flex-col pb-16 lg:pb-0">
      <Ruler selected={selected} onSelect={setSelected} />
      <section aria-live="polite" className="flex flex-col gap-8 px-5 py-8 sm:px-7">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-3xl">
            <p className="text-sm text-muted-foreground">
              {event.date}, in the {event.stage.toLowerCase()} stage
            </p>
            <h2 key={event.id} className="mt-1 animate-enter text-3xl font-semibold tracking-[-0.03em] text-balance sm:text-4xl">
              {event.title}
            </h2>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="lg" disabled={selected === 0} onClick={() => setSelected(selected - 1)}>
              Earlier
            </Button>
            <Button size="lg" disabled={selected === timeline.length - 1} onClick={() => setSelected(selected + 1)}>
              Later
            </Button>
          </div>
        </div>
        <div className="grid gap-10 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <div>
            <h3 className="mb-2 text-base font-medium">What changed</h3>
            <ul className="divide-y border-t">
              {event.changes.map((c) => (
                <li key={c.what} className="grid grid-cols-[minmax(0,1fr)_auto] gap-4 py-2.5 text-sm">
                  <span>{c.what}</span>
                  <span className="text-right text-muted-foreground">{c.who}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="mb-3 text-base font-medium">Wings on that day</h3>
            <div className="grid grid-cols-3 gap-3 border-t pt-3">
              <Count value={event.passed} label="passed" tone="text-success" />
              <Count value={event.warnings} label="warnings" tone="text-warning" />
              <Count value={event.blocking} label="blocking" tone="text-destructive" />
            </div>
            <p className="mt-4 text-sm text-pretty text-muted-foreground">{event.note}</p>
          </div>
        </div>
      </section>
    </div>
  )
}
