import type { FileChange } from '@/sample/project'

export type TreeNode =
  | { type: 'folder'; name: string; path: string; children: TreeNode[] }
  | { type: 'file'; name: string; path: string; change: FileChange }

type Folder = Extract<TreeNode, { type: 'folder' }>

/** Turns a flat list of changed paths into folders and files. */
export function buildTree(files: readonly FileChange[]): TreeNode[] {
  const root: Folder = { type: 'folder', name: '', path: '', children: [] }
  for (const change of files) {
    const parts = change.path.split('/')
    let folder = root
    parts.forEach((name, i) => {
      const path = parts.slice(0, i + 1).join('/')
      if (i === parts.length - 1) {
        folder.children.push({ type: 'file', name, path, change })
        return
      }
      let next = folder.children.find((c): c is Folder => c.type === 'folder' && c.name === name)
      if (!next) {
        next = { type: 'folder', name, path, children: [] }
        folder.children.push(next)
      }
      folder = next
    })
  }
  return root.children
}
