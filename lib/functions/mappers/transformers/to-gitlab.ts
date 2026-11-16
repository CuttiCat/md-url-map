import type { FullyUndefinable } from "@cutticat/types"
import type { HrefMapper } from "#/types.ts"
import { encodeRepoPath, resolveRepoHref } from "./internal/index.ts"

/** Options for {@link toGitLab}. */
export type ToGitLabOptions = {
  /** Group and project, e.g. `cutticat-npm/md-url-map` or `group/sub/project`. */
  projectPath: string
  /** Git reference, e.g. `main` or `v1.0.0`. */
  ref: string
  /** POSIX path of the Markdown file relative to the git root. */
  file: string
} & FullyUndefinable<{
  /** Origin URL. Default: {@link defaultGitlabOrigin}. */
  origin: string
}>

/** Default GitLab origin when {@link ToGitLabOptions.origin} is omitted. */
export const defaultGitlabOrigin = "https://gitlab.com"

/**
 * Maps a destination to a GitLab blob or raw URL.
 *
 * Links and definitions use `/{projectPath}/-/blob/{ref}/{path}`. Inline
 * images use `/{projectPath}/-/raw/{ref}/{path}`.
 *
 * @param options - Host, ref, and the Markdown file path inside the repo.
 * @returns A mapper. Compose with {@link when} and {@link isRelative} so
 *   hash and absolute URLs stay put.
 */
export function toGitLab({
  projectPath,
  ref,
  file,
  origin = defaultGitlabOrigin,
}: Readonly<ToGitLabOptions>): HrefMapper {
  const host = origin.replace(/\/$/, "")

  return (href, type) => {
    const { pathFromRepoRoot, hash } = resolveRepoHref(file, href)
    const resource = type === "image" ? "raw" : "blob"

    return `${host}/${encodeRepoPath(projectPath)}/-/${resource}/${encodeURIComponent(ref)}/${encodeRepoPath(pathFromRepoRoot)}${hash}`
  }
}
