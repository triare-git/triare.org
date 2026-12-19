import { rulerDays } from '@/sample/project'

/** Where a day sits on the ruler, as a percentage of its width. */
export function dayToPercent(day: number): number {
  return ((day - rulerDays.first) / (rulerDays.last - rulerDays.first)) * 100
}
