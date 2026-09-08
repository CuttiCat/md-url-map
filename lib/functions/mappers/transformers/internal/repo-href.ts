/**
 * Percent-encodes a repo-relative POSIX path, keeping `/` as a separator.
 *
 * @param pathFromRepoRoot - Path from the git root, `/`-separated.
 * @returns The path with each segment passed through `encodeURIComponent`.
 */
export function encodeRepoPath(pathFromRepoRoot: string): string {
  return pathFromRepoRoot.split("/").map(encodeURIComponent).join("/")
}

/**
 * Resolves a file-relative destination against a Markdown file in the repo.
 *
 * @param markdownPathFromRepoRoot - POSIX path of the Markdown file from the git root.
 * @param href - File-relative destination, optionally with a `#hash`.
 * @returns The resolved repo-relative path and the hash (`""` when absent).
 */
export function resolveRepoHref(
  markdownPathFromRepoRoot: string,
  href: string
): { pathFromRepoRoot: string; hash: string } {
  const from = normalizePathname(markdownPathFromRepoRoot)
  const base = new URL("file:///")
  // Pathname setter encodes `#` / `?`. `new URL("file:///" + from)` would
  // parse them as fragment / query.
  base.pathname = `/${from}`

  const resolved = new URL(href, base)
  const pathFromRepoRoot = decodeRepoPath(resolved.pathname)
  const { hash } = resolved

  return { pathFromRepoRoot, hash }
}

function decodeRepoPath(pathname: string): string {
  const trimmed = dropLeadingSlashes(pathname)

  try {
    return decodeURIComponent(trimmed)
  } catch {
    return trimmed
  }
}

function normalizePathname(pathname: string): string {
  return dropLeadingSlashes(pathname.replaceAll("\\", "/"))
}

function dropLeadingSlashes(pathname: string): string {
  return pathname.replace(/^\/+/, "")
}
