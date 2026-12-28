import assert from "node:assert/strict"
import path from "node:path"
import { test } from "node:test"
import { readmeBackupPath, resolveReadmePath } from "#bin/md-url-map/readme.ts"

test("resolveReadmePath defaults to README.md in the package directory", () => {
  assert.strictEqual(resolveReadmePath("/pkg"), path.resolve("/pkg", "README.md"))
  assert.strictEqual(
    resolveReadmePath("/pkg", "docs/README.md"),
    path.resolve("/pkg/docs/README.md")
  )
})

test("readmeBackupPath names a hidden .orig file next to the README", () => {
  assert.strictEqual(readmeBackupPath("/pkg/README.md"), path.join("/pkg", ".README.md.orig"))
  assert.strictEqual(
    readmeBackupPath("/pkg/docs/Readme.md"),
    path.join("/pkg/docs", ".Readme.md.orig")
  )
})
