import assert from "node:assert/strict"
import { test } from "node:test"
import { isRootRelative } from "#/functions/predicates/is-root-relative.ts"

test("isRootRelative accepts /path hrefs", () => {
  assert.strictEqual(isRootRelative("/absolute.md"), true)
  assert.strictEqual(isRootRelative("/"), true)
  assert.strictEqual(isRootRelative("  /docs/a.md  "), true)
})

test("isRootRelative rejects protocol-relative and file-relative hrefs", () => {
  assert.strictEqual(isRootRelative("//cdn.example/x"), false)
  assert.strictEqual(isRootRelative("./a.md"), false)
  assert.strictEqual(isRootRelative("https://example.com"), false)
  assert.strictEqual(isRootRelative(""), false)
})
