/*
 * Sample project shown until the API serves real projects. Every name,
 * date and number here is made up, and the UI says so.
 */

export type WingsCheck = { id: string; title: string }

export const sampleProject = { name: 'Tidepool', preview: 'pr-14' } as const

export const wingsChecks: readonly WingsCheck[] = [
  { id: 'secrets', title: 'Secrets stay out of the app bundle' },
  { id: 'anon', title: 'Signed-out users read no bookings' },
  { id: 'cross-user', title: "One user can't read another user's bookings" },
  { id: 'admin-page', title: 'Admin bookings page loads' },
  { id: 'tests-assert', title: 'Tests still assert something' },
  { id: 'tests-kept', title: 'No test was skipped or deleted' },
  { id: 'deps', title: 'Dependencies have no known holes' },
  { id: 'storage', title: 'Storage buckets stay private' },
]

/** Index of the check that fails in the first round. */
export const failingCheck = 3

export const failingProof = 'GET /admin/bookings as an admin returned 403. Expected 200.'

export type FileChange = { path: string; added: number; removed: number }

export const changedFiles: readonly FileChange[] = [
  { path: 'supabase/migrations/20261218090000_bookings_admin.sql', added: 34, removed: 0 },
  { path: 'src/pages/AdminBookings.tsx', added: 118, removed: 6 },
  { path: 'src/lib/bookings.ts', added: 12, removed: 3 },
]

export const fixSteps: readonly string[] = [
  'Read supabase/policies/bookings.sql',
  'Edited the bookings_admin_read policy',
]

export type TimelineEvent = {
  id: string
  day: number
  date: string
  stage: 'Idea' | 'Build' | 'Beta'
  title: string
  passed: number
  warnings: number
  blocking: number
  note: string
  changes: readonly { what: string; who: string }[]
}

/** Days of the month that the ruler spans. */
export const rulerDays = { first: 1, last: 20 } as const

export const stageStarts: readonly { stage: TimelineEvent['stage']; day: number }[] = [
  { stage: 'Idea', day: 1 },
  { stage: 'Build', day: 8 },
  { stage: 'Beta', day: 14 },
]

export const timeline: readonly TimelineEvent[] = [
  {
    id: 'start',
    day: 2,
    date: 'Dec 2',
    stage: 'Idea',
    title: 'Tidepool started as a Lovable sketch',
    passed: 0,
    warnings: 0,
    blocking: 0,
    note: "Wings hadn't run yet, because nothing was connected.",
    changes: [
      { what: 'First screens for the class list and booking form', who: 'Lovable' },
      { what: 'Supabase project created with 3 tables', who: 'Lovable' },
    ],
  },
  {
    id: 'connected',
    day: 9,
    date: 'Dec 9',
    stage: 'Build',
    title: 'Repo connected, and the brain read 212 files',
    passed: 6,
    warnings: 3,
    blocking: 2,
    note: 'The first run found an exposed service key and an open storage bucket.',
    changes: [
      { what: 'GitHub repo linked to Triare', who: 'You' },
      { what: 'Service key moved to the server', who: 'Claude Code' },
      { what: 'Storage bucket made private', who: 'Claude Code' },
    ],
  },
  {
    id: 'beta',
    day: 14,
    date: 'Dec 14',
    stage: 'Beta',
    title: 'Moved to beta with 14 testers',
    passed: 10,
    warnings: 1,
    blocking: 0,
    note: 'One warning is left: a checkout test that asserts nothing.',
    changes: [
      { what: 'Stage set to beta', who: 'You' },
      { what: 'Invites sent to 14 testers', who: 'You' },
    ],
  },
  {
    id: 'checkout',
    day: 16,
    date: 'Dec 16',
    stage: 'Beta',
    title: 'Stripe checkout merged from a phone',
    passed: 10,
    warnings: 1,
    blocking: 0,
    note: 'You tried the preview on your phone before the merge.',
    changes: [
      { what: 'Checkout page and webhook handler', who: 'Claude Code' },
      { what: 'Preview tried on your phone', who: 'You' },
      { what: 'Merged to main', who: 'You' },
    ],
  },
  {
    id: 'today',
    day: 18,
    date: 'Today',
    stage: 'Beta',
    title: 'Wings stopped a merge because the admin page broke',
    passed: 7,
    warnings: 0,
    blocking: 1,
    note: 'The fix is in preview pr-14 and waits on your review.',
    changes: [
      { what: 'Admin bookings page returned 403 for admins', who: 'Wings' },
      { what: 'Admin read policy drafted', who: 'Claude Code' },
    ],
  },
]

export type NextItem = {
  id: string
  why: string
  title: string
  action: string
  doneLabel: string
  facts: readonly { label: string; value: string }[]
}

export const nextItems: readonly NextItem[] = [
  {
    id: 'merge',
    why: 'Wings passed the fix you asked for',
    title: 'Merge the admin bookings fix',
    action: 'Merge to main',
    doneLabel: 'Merged',
    facts: [
      { label: 'Checks passed', value: '8 of 8' },
      { label: 'Files changed', value: '3' },
      { label: 'Preview', value: 'pr-14' },
    ],
  },
  {
    id: 'question',
    why: 'Claude Code is waiting on your answer',
    title: 'Should the waitlist email go out when a spot opens?',
    action: 'Yes, when a spot opens',
    doneLabel: 'Answered',
    facts: [
      { label: 'Asked', value: '12 min ago' },
      { label: 'Holds up', value: '1 task' },
    ],
  },
  {
    id: 'preview',
    why: 'A preview is ready for your phone',
    title: 'Try the new checkout before testers see it',
    action: 'Open the preview',
    doneLabel: 'Opened',
    facts: [
      { label: 'Checks passed', value: '9 of 10' },
      { label: 'Warning', value: '1 empty test' },
      { label: 'Preview', value: 'pr-15' },
    ],
  },
]
