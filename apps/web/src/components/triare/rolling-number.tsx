import { cn } from '@/lib/utils'

/** A number that rolls up into place each time its value changes. */
export function RollingNumber({ value, className }: { value: number; className?: string }) {
  return (
    <span className={cn('inline-flex overflow-hidden tabular-nums', className)}>
      <span key={value} className="inline-block animate-roll">
        {value}
      </span>
    </span>
  )
}
