import assert from "node:assert/strict"
import { test } from "node:test"
import { when } from "#/functions/mappers/when.ts"
import { isHash } from "#/functions/predicates/is-hash.ts"
import { isRelative } from "#/functions/predicates/is-relative.ts"

test("when applies the mapper only if the predicate passes", () => {
  const mapper = when(
    href => href.startsWith("./"),
    href => `MAP:${href}`
  )

  assert.strictEqual(mapper("./a.md", "other"), "MAP:./a.md")
  assert.strictEqual(mapper("https://example.com", "other"), "https://example.com")
})

test("when(isRelative) leaves hash and absolute hrefs unchanged", () => {
  const mapper = when(isRelative, href => `MAP:${href}`)

  assert.strictEqual(mapper("./a.md", "other"), "MAP:./a.md")
  assert.strictEqual(mapper("#overview", "other"), "#overview")
  assert.strictEqual(mapper("https://example.com", "other"), "https://example.com")
})

test("when(isHash) maps only hash destinations", () => {
  const mapper = when(isHash, () => "#other")

  assert.strictEqual(mapper("#overview", "other"), "#other")
  assert.strictEqual(mapper("./a.md", "other"), "./a.md")
})

test("when forwards the destination type", () => {
  const mapper = when(
    (href, type) => href.startsWith("./") && type === "image",
    (href, type) => `${type}:${href}`
  )

  assert.strictEqual(mapper("./a.png", "image"), "image:./a.png")
  assert.strictEqual(mapper("./a.md", "other"), "./a.md")
})
