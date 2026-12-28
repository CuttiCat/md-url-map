import assert from "node:assert/strict"
import { test } from "node:test"
import { defaultGithubOrigin, toGitHub } from "#/functions/mappers/transformers/to-github.ts"

test("toGitHub builds a path-style blob URL", () => {
  assert.strictEqual(
    toGitHub({ owner: "cutticat", repo: "md-url-map", ref: "main", file: "README.md" })(
      "./documents/STRUCTURE.md",
      "other"
    ),
    "https://github.com/cutticat/md-url-map/blob/main/documents/STRUCTURE.md"
  )
})

test("toGitHub encodes & in path segments", () => {
  assert.strictEqual(
    toGitHub({ owner: "acme", repo: "app", ref: "main", file: "README.md" })(
      "./foo&bar.md",
      "other"
    ),
    "https://github.com/acme/app/blob/main/foo%26bar.md"
  )
})

test("toGitHub strips a trailing slash on origin and encodes spaces and refs", () => {
  assert.strictEqual(
    toGitHub({
      owner: "cutticat",
      repo: "md-url-map",
      ref: "feature/x",
      file: "README.md",
      origin: `${defaultGithubOrigin}/`,
    })("./my file.md", "other"),
    "https://github.com/cutticat/md-url-map/blob/feature%2Fx/my%20file.md"
  )
})

test("toGitHub drops a query on the href and encodes # in a directory name", () => {
  assert.strictEqual(
    toGitHub({ owner: "acme", repo: "app", ref: "main", file: "README.md" })(
      "./a.md?raw=1",
      "other"
    ),
    "https://github.com/acme/app/blob/main/a.md"
  )
  assert.strictEqual(
    toGitHub({
      owner: "acme",
      repo: "app",
      ref: "main",
      file: "packages/foo#bar/README.md",
    })("./setup.md", "other"),
    "https://github.com/acme/app/blob/main/packages/foo%23bar/setup.md"
  )
})

test("toGitHub builds a raw URL for an inline image", () => {
  assert.strictEqual(
    toGitHub({ owner: "acme", repo: "app", ref: "main", file: "README.md" })("./logo.png", "image"),
    "https://github.com/acme/app/raw/main/logo.png"
  )
})
