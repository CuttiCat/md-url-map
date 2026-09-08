import path from "node:path"
import { findFilesByNames } from "@cutticat/fs-extras"

/**
 * Path of `filePath` relative to the enclosing git root.
 *
 * Walks up from the file's directory to a `.git` folder or worktree file.
 *
 * @param filePath - File to locate.
 * @returns The path from the git root, or `undefined` if there is no `.git`.
 */
export async function pathFromGitRoot(filePath: string): Promise<string | undefined> {
  const absoluteFilePath = path.resolve(filePath)
  const absoluteFileDir = path.dirname(absoluteFilePath)
  const [gitDir] = await findFilesByNames(absoluteFileDir, [".git"], { type: "up", limit: 1 })

  return gitDir != null ? path.relative(path.dirname(gitDir), absoluteFilePath) : undefined
}
