import assert from "node:assert"
import { test } from "node:test"
import { defaultGithubOrigin, toGitHub } from "@/functions/mappers/transformers/to-github.js"

test("toGitHub builds a path-style blob URL", () => {
  assert.strictEqual(
    toGitHub({ owner: "cutticat", repo: "md-url-map", ref: "main", file: "README.md" })(
      "./documents/STRUCTURE.md"
    ),
    "https://github.com/cutticat/md-url-map/blob/main/documents/STRUCTURE.md"
  )
})

test("toGitHub encodes & in path segments", () => {
  assert.strictEqual(
    toGitHub({ owner: "acme", repo: "app", ref: "main", file: "README.md" })("./foo&bar.md"),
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
    })("./my file.md"),
    "https://github.com/cutticat/md-url-map/blob/feature%2Fx/my%20file.md"
  )
})

test("toGitHub drops a query on the href and encodes # in a directory name", () => {
  assert.strictEqual(
    toGitHub({ owner: "acme", repo: "app", ref: "main", file: "README.md" })("./a.md?raw=1"),
    "https://github.com/acme/app/blob/main/a.md"
  )
  assert.strictEqual(
    toGitHub({
      owner: "acme",
      repo: "app",
      ref: "main",
      file: "packages/foo#bar/README.md",
    })("./setup.md"),
    "https://github.com/acme/app/blob/main/packages/foo%23bar/setup.md"
  )
})
