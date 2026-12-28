import assert from "node:assert/strict"
import { readFile } from "node:fs/promises"
import path from "node:path"
import { test } from "node:test"
import { canAccess, createFileTree, withTempDir } from "@cutticat/fs-extras"
import { pack } from "#bin/md-url-map/commands/pack.ts"
import { restore } from "#bin/md-url-map/commands/restore.ts"

test("restore puts the README from before pack back byte for byte", async () => {
  await withTempDir(async root => {
    const original = Buffer.from("# Demo\r\n\n[doc](./a.md)\n\nUncommitted edit — ü\n")
    await createFileTree(root, {
      ".git": {},
      "package.json": JSON.stringify({
        repository: { url: "https://github.com/acme/app.git" },
      }),
      "README.md": original.toString(),
    })
    const readmePath = path.join(root, "README.md")

    await pack({
      directory: root,
      ref: "main",
      origin: undefined,
      file: undefined,
      readme: undefined,
      host: undefined,
    })
    assert.notDeepStrictEqual(await readFile(readmePath), original)

    const result = await restore({ directory: root, readme: undefined })

    assert.deepStrictEqual(result, { readmePath, restored: true })
    assert.deepStrictEqual(await readFile(readmePath), original)
    assert.strictEqual(await canAccess(path.join(root, ".README.md.orig")), false)
  })
})

test("restore is a no-op without a backup", async () => {
  await withTempDir(async root => {
    const readme = "[doc](https://example.com)\n"
    await createFileTree(root, { "README.md": readme })
    const readmePath = path.join(root, "README.md")

    const result = await restore({ directory: root, readme: undefined })

    assert.deepStrictEqual(result, { readmePath, restored: false })
    assert.strictEqual(await readFile(readmePath, "utf8"), readme)
  })
})

test("restore is a no-op when the README is missing too", async () => {
  await withTempDir(async root => {
    const result = await restore({ directory: root, readme: undefined })
    assert.strictEqual(result.restored, false)
  })
})

test("restore honors --readme", async () => {
  await withTempDir(async root => {
    await createFileTree(root, {
      docs: { "README.md": "packed\n", ".README.md.orig": "original\n" },
    })

    const result = await restore({ directory: root, readme: "docs/README.md" })

    assert.strictEqual(result.restored, true)
    assert.strictEqual(await readFile(path.join(root, "docs", "README.md"), "utf8"), "original\n")
    assert.strictEqual(await canAccess(path.join(root, "docs", ".README.md.orig")), false)
  })
})
