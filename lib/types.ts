/**
 * Whether a Markdown destination is an inline image.
 *
 * `"image"` is `![alt](href)`. Links and reference definitions are `"other"`.
 */
export type HrefType = "image" | "other"

/**
 * Maps a Markdown destination to its replacement.
 *
 * @param href - Destination from the Markdown source, with backslash escapes
 *   removed. HTML entities are not decoded.
 * @param type - `"image"` for `![alt](href)`, `"other"` for links and
 *   reference definitions.
 * @returns Replacement written back into that destination span.
 */
export type HrefMapper = (href: string, type: HrefType) => string

/**
 * Whether a destination should be rewritten by a mapper.
 *
 * @param href - Destination from the Markdown source, with backslash escapes
 *   removed. HTML entities are not decoded.
 * @param type - `"image"` for `![alt](href)`, `"other"` for links and
 *   reference definitions.
 * @returns `true` when the mapper should run.
 */
export type HrefPredicate = (href: string, type: HrefType) => boolean
