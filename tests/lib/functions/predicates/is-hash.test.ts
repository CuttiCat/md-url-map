import assert from "node:assert/strict"
import { test } from "node:test"
import { isHash } from "#/functions/predicates/is-hash.ts"

test("isHash accepts hash-only destinations", () => {
  assert.strictEqual(isHash("#overview"), true)
  assert.strictEqual(isHash("#"), true)
  assert.strictEqual(isHash("  #overview  "), true)
})

test("isHash rejects hrefs that only contain a hash after a path", () => {
  assert.strictEqual(isHash("./a.md#overview"), false)
  assert.strictEqual(isHash("https://example.com#hash"), false)
  assert.strictEqual(isHash(""), false)
})
