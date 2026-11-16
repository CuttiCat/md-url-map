import type { FullyUndefinable } from "@cutticat/types"
import type { HrefMapper } from "#/types.ts"
import { encodeRepoPath, resolveRepoHref } from "./internal/index.ts"

/** Options for {@link toGitFlic}. */
export type ToGitFlicOptions = {
  /** GitFlic owner (company, team, or user). */
  owner: string
  /** GitFlic project slug. */
  project: string
  /** Git reference, e.g. `main` or `v1.0.0`. */
  ref: string
  /** POSIX path of the Markdown file relative to the git root. */
  file: string
} & FullyUndefinable<{
  /** Origin URL. Default: {@link defaultGitflicOrigin}. */
  origin: string
}>

/** Default GitFlic origin when {@link ToGitFlicOptions.origin} is omitted. */
export const defaultGitflicOrigin = "https://gitflic.ru"

/**
 * Maps a destination to a GitFlic blob or raw URL.
 *
 * Links and definitions use
 * `/project/{owner}/{project}/blob?branch={ref}&file={path}`. Inline images
 * use `/project/{owner}/{project}/blob/raw?branch={ref}&file={path}`.
 *
 * @param options - Host, ref, and the Markdown file path inside the repo.
 * @returns A mapper. Compose with {@link when} and {@link isRelative} so
 *   hash and absolute URLs stay put.
 */
export function toGitFlic({
  owner,
  project,
  ref,
  file,
  origin = defaultGitflicOrigin,
}: Readonly<ToGitFlicOptions>): HrefMapper {
  const host = origin.replace(/\/$/, "")

  return (href, type) => {
    const { pathFromRepoRoot, hash } = resolveRepoHref(file, href)
    const branch = encodeURIComponent(ref)
    const resource = type === "image" ? "blob/raw" : "blob"

    return `${host}/project/${encodeURIComponent(owner)}/${encodeURIComponent(project)}/${resource}?branch=${branch}&file=${encodeRepoPath(pathFromRepoRoot)}${hash}`
  }
}
