import type { FullyUndefinable } from "@cutticat/types"
import type { HrefMapper } from "@/types.js"
import { encodeRepoPath, resolveRepoHref } from "./internal/index.js"

/** Options for {@link toGitHub}. */
export type ToGitHubOptions = {
  /** GitHub owner (user or organization). */
  owner: string
  /** Repository name. */
  repo: string
  /** Git reference, e.g. `main` or `v1.0.0`. */
  ref: string
  /** POSIX path of the Markdown file relative to the git root. */
  file: string
} & FullyUndefinable<{
  /** Origin URL. Default: {@link defaultGithubOrigin}. */
  origin: string
}>

/** Default GitHub origin when {@link ToGitHubOptions.origin} is omitted. */
export const defaultGithubOrigin = "https://github.com"

/**
 * Maps a destination to a GitHub blob or raw URL.
 *
 * Links and definitions use `/{owner}/{repo}/blob/{ref}/{path}`. Inline images
 * use `/{owner}/{repo}/raw/{ref}/{path}`.
 *
 * @param options - Host, ref, and the Markdown file path inside the repo.
 * @returns A mapper. Compose with {@link when} and {@link isRelative} so
 *   hash and absolute URLs stay put.
 */
export function toGitHub({
  owner,
  repo,
  ref,
  file,
  origin = defaultGithubOrigin,
}: Readonly<ToGitHubOptions>): HrefMapper {
  const host = origin.replace(/\/$/, "")

  return (href, type) => {
    const { pathFromRepoRoot, hash } = resolveRepoHref(file, href)
    const resource = type === "image" ? "raw" : "blob"

    return `${host}/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/${resource}/${encodeURIComponent(ref)}/${encodeRepoPath(pathFromRepoRoot)}${hash}`
  }
}
