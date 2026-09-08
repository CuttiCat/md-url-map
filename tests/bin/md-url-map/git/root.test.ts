import assert from "node:assert"
import path from "node:path"
import { test } from "node:test"
import { createTestTree, withTempDir } from "@cutticat/fs-extras"
import { pathFromGitRoot } from "@bin/md-url-map/git/root.js"

test("pathFromGitRoot returns a path from the git root", async () => {
  await withTempDir(async root => {
    await createTestTree(root, {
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
    await createTestTree(root, { "README.md": "# hi\n" })
    assert.strictEqual(await pathFromGitRoot(path.join(root, "README.md")), undefined)
  })
})

test("pathFromGitRoot accepts a .git worktree file", async () => {
  await withTempDir(async root => {
    await createTestTree(root, {
      ".git": "gitdir: /tmp/worktrees/demo\n",
      "README.md": "# hi\n",
    })

    assert.strictEqual(await pathFromGitRoot(path.join(root, "README.md")), "README.md")
  })
})
