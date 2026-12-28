import assert from "node:assert/strict"
import { test } from "node:test"
import { isRelative, map, toBase, toGitFlic, when } from "#/index.ts"

test("the public barrel exports toBase", () => {
  const output = map(
    "[doc](./a.md)",
    when(isRelative, toBase({ base: "https://example.com/docs/README.md" }))
  )

  assert.strictEqual(output, "[doc](<https://example.com/docs/a.md>)")
})

test("the public barrel exports the pack-time composition", () => {
  const output = map(
    "[doc](./a.md)",
    when(isRelative, toGitFlic({ owner: "o", project: "p", ref: "main", file: "README.md" }))
  )

  assert.strictEqual(output, "[doc](<https://gitflic.ru/project/o/p/blob?branch=main&file=a.md>)")
})
