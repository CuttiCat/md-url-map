import assert from "node:assert/strict"
import { test } from "node:test"
import { repositoryUrlFromPackage } from "#bin/md-url-map/git/package.ts"

test("repositoryUrlFromPackage reads a string or { url }", () => {
  assert.strictEqual(
    repositoryUrlFromPackage({ repository: "https://gitflic.ru/project/o/p" }),
    "https://gitflic.ru/project/o/p"
  )
  assert.strictEqual(
    repositoryUrlFromPackage({
      repository: { type: "git", url: "https://github.com/o/r.git" },
    }),
    "https://github.com/o/r.git"
  )
  assert.strictEqual(repositoryUrlFromPackage({}), undefined)
  assert.strictEqual(repositoryUrlFromPackage({ repository: { type: "git" } }), undefined)
  assert.strictEqual(repositoryUrlFromPackage({ repository: "  " }), undefined)
  assert.strictEqual(repositoryUrlFromPackage(null), undefined)
  assert.strictEqual(repositoryUrlFromPackage("pkg"), undefined)
  assert.strictEqual(
    repositoryUrlFromPackage({ repository: ["https://github.com/o/r"] }),
    undefined
  )
  assert.strictEqual(
    repositoryUrlFromPackage({
      repository: { type: "git", url: "https://github.com/o/r", directory: "packages/x" },
    }),
    "https://github.com/o/r"
  )
})
