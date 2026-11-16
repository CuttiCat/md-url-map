import { isAbsolute } from "./is-absolute.ts"
import { isHash } from "./is-hash.ts"
import { isProtocolRelative } from "./is-protocol-relative.ts"
import { isRootRelative } from "./is-root-relative.ts"

/**
 * File-relative destinations: `./a.md`, `../b.md`, `docs/c.md`.
 *
 * Hash-only fragments, root-relative `/path`, protocol-relative `//host`,
 * empty strings, and absolute URLs (`https:`, `mailto:`) are not relative.
 *
 * @param href - Destination to test.
 * @returns `true` for file-relative hrefs.
 */
export function isRelative(href: string): boolean {
  const value = href.trim()

  return (
    value !== "" &&
    !isHash(value) &&
    !isProtocolRelative(value) &&
    !isRootRelative(value) &&
    !isAbsolute(value)
  )
}
