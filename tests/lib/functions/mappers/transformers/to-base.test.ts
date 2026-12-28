import assert from "node:assert/strict"
import { test } from "node:test"
import { map } from "#/functions/map.ts"
import { toBase } from "#/functions/mappers/transformers/to-base.ts"
import { when } from "#/functions/mappers/when.ts"
import { isRelative } from "#/functions/predicates/is-relative.ts"

test("map(md, when(isRelative, toBase)) rewrites relative docs and keeps hash and https", () => {
  const markdown = [
    "[structure](documents/STRUCTURE.md)",
    "[here](#overview)",
    "[site](https://example.com)",
  ].join("\n")

  const output = map(
    markdown,
    when(isRelative, toBase({ base: "https://docs.example.com/README.md" }))
  )

  assert.ok(output.includes("](<https://docs.example.com/documents/STRUCTURE.md>)"))
  assert.ok(output.includes("[here](#overview)"))
  assert.ok(output.includes("[site](https://example.com)"))
})

test("toBase resolves hrefs against the document URL", () => {
  const mapper = toBase({ base: "https://example.com/docs/README.md" })

  assert.strictEqual(mapper("./a.md", "other"), "https://example.com/docs/a.md")
  assert.strictEqual(mapper("../schema.md", "other"), "https://example.com/schema.md")
  assert.strictEqual(
    mapper("./setup.md#install", "other"),
    "https://example.com/docs/setup.md#install"
  )
})

test("toBase accepts a URL instance", () => {
  assert.strictEqual(
    toBase({ base: new URL("https://example.com/docs/README.md") })("./a.md", "other"),
    "https://example.com/docs/a.md"
  )
})

test("toBase throws TypeError on an invalid base", () => {
  assert.throws(() => toBase({ base: "not a url" }), TypeError)
})

test("toBase without when() resolves a hash against the document URL", () => {
  assert.strictEqual(
    toBase({ base: "https://example.com/docs/README.md" })("#overview", "other"),
    "https://example.com/docs/README.md#overview"
  )
})
