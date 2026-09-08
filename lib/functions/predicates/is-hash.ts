/**
 * Hash-only destinations: `#overview`, `#`.
 *
 * @param href - Destination to test.
 * @returns `true` when the trimmed href starts with `#`.
 */
export function isHash(href: string): boolean {
  return href.trim().startsWith("#")
}
