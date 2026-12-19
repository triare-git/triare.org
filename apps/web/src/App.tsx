import { useEffect, useState } from 'react'
import { Logo } from '@/components/triare/logo'
import { NextView } from '@/components/triare/next-view'
import { ReviewView } from '@/components/triare/review-view'
import { TimelineView } from '@/components/triare/timeline-view'
import { useMediaQuery } from '@/lib/use-media-query'
import { cn } from '@/lib/utils'
import { sampleProject } from '@/sample/project'
import { fetchHealth, type Health } from './api'

export type View = 'next' | 'review' | 'timeline'

const views: readonly { id: View; label: string }[] = [
  { id: 'next', label: 'Next' },
  { id: 'review', label: 'Review' },
  { id: 'timeline', label: 'Timeline' },
]

function ApiStatus() {
  const [health, setHealth] = useState<Health | null>(null)
  const [error, setError] = useState(false)

  useEffect(() => {
    fetchHealth()
      .then(setHealth)
      .catch(() => setError(true))
  }, [])

  return (
    <p role="status" className="text-xs text-muted-foreground">
      {error ? 'API unreachable' : health ? `API ${health.status}, v${health.version}` : 'Checking the API'}
    </p>
  )
}

export default function App() {
  const wide = useMediaQuery('(min-width: 1024px)')
  const [chosen, setChosen] = useState<View | null>(null)
  const view: View = chosen ?? (wide ? 'review' : 'next')

  return (
    <div className="flex min-h-svh flex-col">
      <header className="flex flex-wrap items-center gap-x-6 gap-y-2 border-b px-5 py-3 sm:px-7">
        <Logo />
        <div className="flex min-w-0 flex-col">
          <span className="text-sm font-medium">{sampleProject.name}</span>
          <span className="text-xs text-muted-foreground">Sample project, so nothing here is real yet</span>
        </div>
        <nav
          aria-label="Views"
          className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-3 border-t bg-background pb-[env(safe-area-inset-bottom)] lg:static lg:ml-auto lg:flex lg:gap-1 lg:border-0 lg:pb-0"
        >
          {views.map((v) => (
            <button
              key={v.id}
              type="button"
              aria-current={view === v.id ? 'page' : undefined}
              onClick={() => setChosen(v.id)}
              className={cn(
                'h-14 cursor-pointer text-sm text-muted-foreground transition-[color,background-color] duration-150 ease-out outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 lg:h-9 lg:rounded-lg lg:px-3 lg:hover:bg-muted',
                view === v.id && 'font-medium text-foreground lg:bg-muted',
              )}
            >
              {v.label}
            </button>
          ))}
        </nav>
        <div className="hidden lg:block">
          <ApiStatus />
        </div>
      </header>
      <main className="flex flex-1 flex-col">
        {view === 'next' ? <NextView /> : view === 'review' ? <ReviewView /> : <TimelineView />}
      </main>
    </div>
  )
}
