import { FilePenIcon, ListChecksIcon, SearchIcon, TerminalIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { Bubble, BubbleContent } from '@/components/ui/bubble'
import { Message, MessageContent, MessageHeader } from '@/components/ui/message'
import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from '@/components/ui/trace'
import { fixSteps, sampleProject } from '@/sample/project'
import type { GateState } from './use-gate'

function ToolLine({ icon, children, running = false }: { icon: ReactNode; children: ReactNode; running?: boolean }) {
  return (
    <TraceLine status={running ? 'running' : undefined}>
      <TraceIcon>{icon}</TraceIcon>
      <TraceTitle>{children}</TraceTitle>
    </TraceLine>
  )
}

function YouSaid({ children }: { children: ReactNode }) {
  return (
    <Message align="end">
      <MessageContent>
        <Bubble>
          <BubbleContent>{children}</BubbleContent>
        </Bubble>
      </MessageContent>
    </Message>
  )
}

function AgentSaid({ children }: { children: ReactNode }) {
  return (
    <Message>
      <MessageContent>
        <MessageHeader className="px-0">Claude Code</MessageHeader>
        {children}
      </MessageContent>
    </Message>
  )
}

const planSteps = ['Add an admin read policy for bookings', 'Build the admin bookings page', 'Run the tests']

/** The agent's work on this change, built from Message, Bubble and Trace. */
export function AgentThread({ state }: { state: GateState }) {
  const askedForFix = state.phase === 'fixing' || state.round === 2
  const fixDone = state.round === 2
  return (
    <section aria-label="Claude Code thread" className="flex flex-col gap-6 px-5 py-6 sm:px-7">
      <YouSaid>Add an admin page that lists every booking, newest first.</YouSaid>
      <AgentSaid>
        <Trace>
          <TraceCollapsible>
            <TraceCollapsibleTrigger>
              <ToolLine icon={<ListChecksIcon />}>Planned {planSteps.length} steps</ToolLine>
            </TraceCollapsibleTrigger>
            <TraceCollapsibleContent className="pt-2 pl-6">
              <ol className="flex list-decimal flex-col gap-1 pl-4 text-sm">
                {planSteps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
            </TraceCollapsibleContent>
          </TraceCollapsible>
          <ToolLine icon={<FilePenIcon />}>Wrote the bookings_admin migration</ToolLine>
          <ToolLine icon={<FilePenIcon />}>Edited src/pages/AdminBookings.tsx</ToolLine>
          <ToolLine icon={<TerminalIcon />}>Ran npm test, and 41 tests passed</ToolLine>
        </Trace>
        <p className="text-sm leading-relaxed text-pretty">
          The admin bookings page is ready in preview {sampleProject.preview}. Wings checks it before it can merge.
        </p>
      </AgentSaid>
      {askedForFix ? (
        <>
          <YouSaid>Wings blocked the merge. Fix the admin page so admins can load it.</YouSaid>
          <AgentSaid>
            <Trace>
              {fixSteps.map((step, i) =>
                i < state.fixed || fixDone ? (
                  <ToolLine key={step} icon={i === 0 ? <SearchIcon /> : <FilePenIcon />}>
                    {step}
                  </ToolLine>
                ) : i === state.fixed ? (
                  <ToolLine key={step} icon={i === 0 ? <SearchIcon /> : <FilePenIcon />} running>
                    {step}
                  </ToolLine>
                ) : null,
              )}
            </Trace>
            {fixDone ? (
              <p className="animate-enter text-sm leading-relaxed text-pretty">
                Fixed. Admins can read every booking again, and signed-out users still read none. Wings is checking
                it again.
              </p>
            ) : null}
          </AgentSaid>
        </>
      ) : null}
    </section>
  )
}
