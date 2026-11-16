import { rename } from "node:fs/promises"
import { canAccess } from "@cutticat/fs-extras"
import type { FullyUndefinable } from "@cutticat/types"
import { readmeBackupPath, resolveReadmePath } from "../readme.ts"

/** CLI options for `md-url-map restore`. */
export type RestoreOptions = {
  /** Package directory that contains the README. */
  directory: string
} & FullyUndefinable<{
  /** README path relative to the package. */
  readme: string
}>

/** Result of `md-url-map restore`. */
export type RestoreResult = {
  /** Absolute path of the README. */
  readmePath: string
  /** Whether a backup was moved back over the README. */
  restored: boolean
}

/**
 * Moves the README backup left by `pack` back over the README.
 *
 * Without a backup, does nothing, so it is safe as a `postpack` hook after a
 * `pack` that changed nothing.
 *
 * @param options - Package directory and optional README path.
 * @returns The README path and whether it was restored.
 */
export async function restore(options: Readonly<RestoreOptions>): Promise<RestoreResult> {
  const readmePath = resolveReadmePath(options.directory, options.readme)
  const backupPath = readmeBackupPath(readmePath)
  if (!(await canAccess(backupPath))) return { readmePath, restored: false }

  await rename(backupPath, readmePath)

  return { readmePath, restored: true }
}
