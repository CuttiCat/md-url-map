import { parse, postprocess, preprocess } from "micromark"
import type { HrefMapper, HrefType } from "../types.js"

/**
 * Maps every Markdown destination through `mapHref`.
 *
 * Walks `[text](href)`, images, and `[id]: href` definitions. Code spans and
 * fenced blocks are skipped. Each replacement is written as a `<url>`
 * destination. Compose with {@link when} to filter hrefs.
 *
 * @param markdown - Source Markdown text.
 * @param mapHref - Receives the destination (backslash escapes removed) and
 *   `"image"` or `"other"`, and returns its replacement. Return the same
 *   string to leave it unchanged.
 * @returns A new Markdown string. Only destination spans change.
 */
export function map(markdown: string, mapHref: HrefMapper): string {
  return replace(markdown, collectReplacements(markdown, mapHref))

  // Utils

  type Replacement = {
    start: number
    end: number
    value: string
  }

  function collectReplacements(source: string, rewrite: HrefMapper): Replacement[] {
    const replacements: Replacement[] = []
    const open: string[] = []

    for (const [kind, token] of parseDestinations(source)) {
      if (kind === "enter") {
        open.push(token.type)
        continue
      }

      if (kind !== "exit") continue

      open.pop()

      if (token.type !== "resourceDestination" && token.type !== "definitionDestination") continue

      const type: HrefType = open.includes("image") ? "image" : "other"

      const start = token.start.offset
      const end = token.end.offset
      if (start == null || end == null) continue

      const href = decodeDestination(source.slice(start, end))
      const next = rewrite(href, type)
      if (next === href) continue

      replacements.push({ start, end, value: `<${next}>` })
    }

    return replacements
  }

  function replace(source: string, replacements: readonly Replacement[]): string {
    let result = source
    for (const { start, end, value } of replacements.toReversed())
      result = result.slice(0, start) + value + result.slice(end)

    return result
  }

  function parseDestinations(source: string) {
    return postprocess(
      parse()
        .document()
        .write(preprocess()(source, "utf8", true))
    )
  }

  function decodeDestination(raw: string): string {
    const text = raw.startsWith("<") && raw.endsWith(">") ? raw.slice(1, -1) : raw
    return text.replace(/\\([!"#$%&'()*+,\-./:;<=>?@[\\\]^_`{|}~])/g, "$1")
  }
}
