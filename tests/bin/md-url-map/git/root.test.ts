import assert from "node:assert/strict"
import path from "node:path"
import { test } from "node:test"
import { createFileTree, withTempDir } from "@cutticat/fs-extras"
import { pathFromGitRoot } from "#bin/md-url-map/git/root.ts"

test("pathFromGitRoot returns a path from the git root", async () => {
  await withTempDir(async root => {
    await createFileTree(root, {
      ".git": {},
      packages: { plugin: { "README.md": "# hi\n" } },
    })

    assert.strictEqual(
      await pathFromGitRoot(path.join(root, "packages", "plugin", "README.md")),
      "packages/plugin/README.md"
    )
  })
})

test("pathFromGitRoot returns undefined when there is no .git", async () => {
  await withTempDir(async root => {
    await createFileTree(root, { "README.md": "# hi\n" })
    assert.strictEqual(await pathFromGitRoot(path.join(root, "README.md")), undefined)
  })
})

test("pathFromGitRoot accepts a .git worktree file", async () => {
  await withTempDir(async root => {
    await createFileTree(root, {
      ".git": "gitdir: /tmp/worktrees/demo\n",
      "README.md": "# hi\n",
    })

    assert.strictEqual(await pathFromGitRoot(path.join(root, "README.md")), "README.md")
  })
})
