import assert from "node:assert/strict"
import { test } from "node:test"
import { isRelative } from "#/functions/predicates/is-relative.ts"

test("isRelative accepts file-relative paths", () => {
  assert.strictEqual(isRelative("./documents/STRUCTURE.md"), true)
  assert.strictEqual(isRelative("../LICENSE.txt"), true)
  assert.strictEqual(isRelative("documents/STRUCTURE.md"), true)
  assert.strictEqual(isRelative("./a.md#overview"), true)
  assert.strictEqual(isRelative("  ./a.md  "), true)
  assert.strictEqual(isRelative("www.example.com/a"), true)
  assert.strictEqual(isRelative("?foo=1"), true)
})

test("isRelative rejects hash, rooted, and absolute hrefs", () => {
  assert.strictEqual(isRelative("#overview"), false)
  assert.strictEqual(isRelative("https://example.com/a.md"), false)
  assert.strictEqual(isRelative("mailto:a@b.c"), false)
  assert.strictEqual(isRelative("data:text/plain,hi"), false)
  assert.strictEqual(isRelative("tel:+123"), false)
  assert.strictEqual(isRelative("//cdn.example/x"), false)
  assert.strictEqual(isRelative("/absolute.md"), false)
  assert.strictEqual(isRelative(""), false)
  assert.strictEqual(isRelative("   "), false)
  assert.strictEqual(isRelative("foo:bar.md"), false)
  assert.strictEqual(isRelative("C:\\docs\\a.md"), false)
})
