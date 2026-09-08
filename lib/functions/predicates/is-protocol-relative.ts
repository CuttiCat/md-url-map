/**
 * Protocol-relative destinations: `//cdn.example/x`.
 *
 * @param href - Destination to test.
 * @returns `true` when the trimmed href starts with `//`.
 */
export function isProtocolRelative(href: string): boolean {
  return href.trim().startsWith("//")
}
