import type { HrefMapper } from "#/types.ts"

/** Options for {@link toBase}. */
export type ToBaseOptions = {
  /** Base URL of the Markdown file, as if opened in a browser. */
  base: string | URL
}

/**
 * Maps a destination with WHATWG `new URL(href, base)`.
 *
 * The destination type is ignored.
 *
 * @param options - Document URL used as the resolve base.
 * @returns A mapper. Compose with {@link when} and {@link isRelative} so
 *   hash and absolute URLs stay put.
 */
export function toBase({ base }: Readonly<ToBaseOptions>): HrefMapper {
  const resolved = new URL(base)
  return href => new URL(href, resolved).href
}
