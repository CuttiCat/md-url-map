import assert from "node:assert"
import { test } from "node:test"
import { when } from "@/functions/mappers/when.js"
import { isHash } from "@/functions/predicates/is-hash.js"
import { isRelative } from "@/functions/predicates/is-relative.js"

test("when applies the mapper only if the predicate passes", () => {
  const mapper = when(
    href => href.startsWith("./"),
    href => `MAP:${href}`
  )

  assert.strictEqual(mapper("./a.md"), "MAP:./a.md")
  assert.strictEqual(mapper("https://example.com"), "https://example.com")
})

test("when(isRelative) leaves hash and absolute hrefs unchanged", () => {
  const mapper = when(isRelative, href => `MAP:${href}`)

  assert.strictEqual(mapper("./a.md"), "MAP:./a.md")
  assert.strictEqual(mapper("#overview"), "#overview")
  assert.strictEqual(mapper("https://example.com"), "https://example.com")
})

test("when(isHash) maps only hash destinations", () => {
  const mapper = when(isHash, () => "#other")

  assert.strictEqual(mapper("#overview"), "#other")
  assert.strictEqual(mapper("./a.md"), "./a.md")
})
