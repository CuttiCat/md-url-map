import { readFile, writeFile } from "node:fs/promises"
import path from "node:path"
import { canAccess, readJsonFile } from "@cutticat/fs-extras"
import { trim } from "@cutticat/text"
import type { FullyUndefinable } from "@cutticat/types"
import {
  parseRepositoryUrl,
  pathFromGitRoot,
  repositoryUrlFromPackage,
  type GitHostKind,
} from "../git/index.ts"
import { mapGit } from "../mapping.ts"

/** CLI options for `md-url-map pack`. */
export type PackOptions = {
  /** Package directory that contains `package.json`. */
  directory: string
  /** Git ref (`main`, tag, …). */
  ref: string
} & FullyUndefinable<{
  /** Override origin from the repository URL. */
  origin: string
  /** Markdown path from the git root. */
  file: string
  /** README path relative to the package. */
  readme: string
  /** Force git host when inference from the URL is wrong. */
  host: GitHostKind
}>

/** Result of `md-url-map pack`. */
export type PackResult = {
  /** Absolute path of the README that was rewritten. */
  readmePath: string
  /** Markdown path from the git root. */
  file: string
  /** Whether any destination changed. */
  changed: boolean
}

/**
 * Rewrites `README.md` in a package using `package.json` `repository`.
 *
 * @param options - Package directory and optional overrides.
 * @returns The README path, the git-root-relative Markdown path, and whether
 *   anything changed.
 */
export async function pack(options: Readonly<PackOptions>): Promise<PackResult> {
  const directory = path.resolve(options.directory)
  const pkgPath = path.join(directory, "package.json")
  const pkg = await readPackageJson(pkgPath)
  const repoUrl = repositoryUrlFromPackage(pkg)
  if (repoUrl == null) throw new Error(`${pkgPath} has no repository URL`)

  let target = parseRepositoryUrl(repoUrl, options.host)
  const origin = trim(options.origin, true)
  if (origin != null) target = { ...target, origin }

  const readmePath = path.resolve(directory, options.readme ?? "README.md")
  const source = await readReadme(readmePath)
  const file = options.file ?? (await pathFromGitRoot(readmePath))
  if (file == null)
    throw new Error(
      "Cannot find the git root; pass --file as the Markdown path from the repository root"
    )

  const next = mapGit(source, target, options.ref, file)
  const changed = next !== source

  if (changed) await writeFile(readmePath, next)

  return { readmePath, file, changed }
}

async function readPackageJson(pkgPath: string): Promise<unknown> {
  if (!(await canAccess(pkgPath))) throw new Error(`No package.json in ${path.dirname(pkgPath)}`)
  return readJsonFile(pkgPath)
}

async function readReadme(readmePath: string): Promise<string> {
  if (!(await canAccess(readmePath))) throw new Error(`README not found: ${readmePath}`)
  return readFile(readmePath, "utf8")
}
