import { changedFiles } from '@/sample/project'
import { AgentThread } from './agent-thread'
import { ChangedFiles } from './changed-files'
import { PreviewPane } from './preview-pane'
import { useGate } from './use-gate'
import { WingsGate } from './wings-gate'

/**
 * The desktop review: the agent's work on the left, the Wings gate in the
 * middle as the one thing between the change and main, the preview right.
 */
export function ReviewView() {
  const { state, dispatch } = useGate()
  return (
    <div className="grid flex-1 grid-cols-1 pb-16 lg:pb-0 lg:grid-cols-[minmax(0,1fr)_minmax(0,25rem)_minmax(0,21rem)]">
      <AgentThread state={state} />
      <WingsGate state={state} dispatch={dispatch} />
      <aside className="flex flex-col gap-8 px-5 py-6 sm:px-7">
        <PreviewPane state={state} />
        <ChangedFiles files={changedFiles} />
      </aside>
    </div>
  )
}
