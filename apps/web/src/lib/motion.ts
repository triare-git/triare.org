/** True when the person asked their device for less motion. */
export function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/** How long a simulated step waits, or no wait at all under reduced motion. */
export function stepDelay(ms: number): number {
  return prefersReducedMotion() ? 0 : ms
}
