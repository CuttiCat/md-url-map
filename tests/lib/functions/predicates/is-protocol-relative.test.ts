import assert from "node:assert/strict"
import { test } from "node:test"
import { isProtocolRelative } from "#/functions/predicates/is-protocol-relative.ts"

test("isProtocolRelative accepts //host hrefs", () => {
  assert.strictEqual(isProtocolRelative("//cdn.example/x"), true)
  assert.strictEqual(isProtocolRelative("  //cdn.example/x  "), true)
})

test("isProtocolRelative rejects root-relative and scheme URLs", () => {
  assert.strictEqual(isProtocolRelative("/absolute.md"), false)
  assert.strictEqual(isProtocolRelative("https://example.com"), false)
  assert.strictEqual(isProtocolRelative("./a.md"), false)
  assert.strictEqual(isProtocolRelative(""), false)
})
