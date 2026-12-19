import { cn } from '@/lib/utils'

/** A check that draws itself once, for a finished step. */
export function CheckMark({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.4}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn('size-4', className)}
    >
      <path d="M5 12.5l4.5 4.5L19 7.5" strokeDasharray={24} className="animate-draw" />
    </svg>
  )
}
