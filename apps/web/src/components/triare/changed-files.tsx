import { ChevronRightIcon, FileIcon, FolderIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { buildTree, type TreeNode } from '@/lib/file-tree'
import type { FileChange } from '@/sample/project'

function Counts({ change }: { change: FileChange }) {
  return (
    <span className="ml-auto flex gap-2 pl-3 font-mono text-xs tabular-nums">
      <span className="min-w-8 text-right text-success">+{change.added}</span>
      <span className="min-w-6 text-right text-destructive">−{change.removed}</span>
    </span>
  )
}

function FileTreeNode({ node }: { node: TreeNode }) {
  if (node.type === 'folder') {
    return (
      <Collapsible defaultOpen>
        <CollapsibleTrigger render={<Button variant="ghost" size="sm" className="w-full justify-start" />}>
          <ChevronRightIcon className="transition-transform group-data-panel-open/button:rotate-90" />
          <FolderIcon />
          {node.name}
        </CollapsibleTrigger>
        <CollapsibleContent>
          <div className="ml-4 flex flex-col">
            {node.children.map((child) => (
              <FileTreeNode key={child.path} node={child} />
            ))}
          </div>
        </CollapsibleContent>
      </Collapsible>
    )
  }
  return (
    <div className="flex h-7 min-w-0 items-center gap-1.5 px-2.5 text-[0.8rem]">
      <FileIcon className="size-3.5 shrink-0 text-muted-foreground" />
      <span className="min-w-0 truncate" title={node.path}>
        {node.name}
      </span>
      <Counts change={node.change} />
    </div>
  )
}

/** The files the agent changed, as a folder tree (the File Tree pattern). */
export function ChangedFiles({ files }: { files: readonly FileChange[] }) {
  return (
    <section aria-labelledby="files-title" className="flex flex-col gap-2">
      <h2 id="files-title" className="text-sm font-medium">
        {files.length} files changed
      </h2>
      <div className="flex flex-col">
        {buildTree(files).map((node) => (
          <FileTreeNode key={node.path} node={node} />
        ))}
      </div>
    </section>
  )
}
