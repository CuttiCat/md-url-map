import assert from "node:assert/strict"
import { test } from "node:test"
import { isAbsolute } from "#/functions/predicates/is-absolute.ts"

test("isAbsolute accepts scheme URLs", () => {
  assert.strictEqual(isAbsolute("https://example.com/a.md"), true)
  assert.strictEqual(isAbsolute("http://example.com"), true)
  assert.strictEqual(isAbsolute("mailto:a@b.c"), true)
  assert.strictEqual(isAbsolute("ftp://example.com/a"), true)
  assert.strictEqual(isAbsolute("javascript:alert(1)"), true)
  assert.strictEqual(isAbsolute("  https://example.com  "), true)
  assert.strictEqual(isAbsolute("foo:bar.md"), true)
  assert.strictEqual(isAbsolute("C:\\docs\\a.md"), true)
})

test("isAbsolute rejects hash, rooted, relative, and empty hrefs", () => {
  assert.strictEqual(isAbsolute("#overview"), false)
  assert.strictEqual(isAbsolute("/absolute.md"), false)
  assert.strictEqual(isAbsolute("//cdn.example/x"), false)
  assert.strictEqual(isAbsolute("./a.md"), false)
  assert.strictEqual(isAbsolute("documents/a.md"), false)
  assert.strictEqual(isAbsolute(""), false)
})
