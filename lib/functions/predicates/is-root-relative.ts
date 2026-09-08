/**
 * Root-relative destinations: `/docs/a.md`.
 *
 * Protocol-relative `//host` hrefs are not root-relative.
 *
 * @param href - Destination to test.
 * @returns `true` when the trimmed href starts with `/` but not `//`.
 */
export function isRootRelative(href: string): boolean {
  const value = href.trim()
  return value.startsWith("/") && !value.startsWith("//")
}
