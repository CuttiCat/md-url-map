/**
 * Absolute destinations: `https:`, `mailto:`, and other scheme URLs.
 *
 * Hash (`#`), root-relative (`/`), and protocol-relative (`//`) hrefs are not
 * absolute: they only parse when given a base.
 *
 * @param href - Destination to test.
 * @returns `true` when `href` parses as a scheme URL without a base.
 */
export function isAbsolute(href: string): boolean {
  return URL.canParse(href)
}
