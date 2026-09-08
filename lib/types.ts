/**
 * Maps a Markdown destination to its replacement.
 *
 * @param href - Destination from the Markdown source, with backslash escapes
 *   removed. HTML entities are not decoded.
 * @returns Replacement written back into that destination span.
 */
export type HrefMapper = (href: string) => string

/**
 * Whether a destination should be rewritten by a mapper.
 *
 * @param href - Destination from the Markdown source, with backslash escapes
 *   removed. HTML entities are not decoded.
 * @returns `true` when the mapper should run.
 */
export type HrefPredicate = (href: string) => boolean
