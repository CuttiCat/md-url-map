import assert from "node:assert/strict"
import { test } from "node:test"
import {
  encodeRepoPath,
  resolveRepoHref,
} from "#/functions/mappers/transformers/internal/repo-href.ts"

test("resolveRepoHref joins a sibling path and keeps the hash", () => {
  assert.deepStrictEqual(resolveRepoHref("packages/plugin/README.md", "./setup.md#install"), {
    pathFromRepoRoot: "packages/plugin/setup.md",
    hash: "#install",
  })
})

test("resolveRepoHref walks out of a nested package to the repo root", () => {
  assert.deepStrictEqual(
    resolveRepoHref("packages/plugin/README.md", "../../documents/STRUCTURE.md"),
    { pathFromRepoRoot: "documents/STRUCTURE.md", hash: "" }
  )
})

test("resolveRepoHref accepts Windows separators and a leading slash on file", () => {
  assert.deepStrictEqual(resolveRepoHref("packages\\plugin\\README.md", "./setup.md"), {
    pathFromRepoRoot: "packages/plugin/setup.md",
    hash: "",
  })
  assert.deepStrictEqual(resolveRepoHref("/README.md", "./a.md"), {
    pathFromRepoRoot: "a.md",
    hash: "",
  })
})

test("resolveRepoHref keeps a # in a directory name on file", () => {
  assert.deepStrictEqual(resolveRepoHref("packages/foo#bar/README.md", "./setup.md"), {
    pathFromRepoRoot: "packages/foo#bar/setup.md",
    hash: "",
  })
})

test("resolveRepoHref drops a query and keeps the hash", () => {
  assert.deepStrictEqual(resolveRepoHref("packages/plugin/README.md", "./a.md?raw=1#h"), {
    pathFromRepoRoot: "packages/plugin/a.md",
    hash: "#h",
  })
})

test("resolveRepoHref keeps a ? in a directory name on file", () => {
  assert.deepStrictEqual(resolveRepoHref("docs/foo?x/README.md", "./a.md"), {
    pathFromRepoRoot: "docs/foo?x/a.md",
    hash: "",
  })
})

test("encodeRepoPath keeps slashes and encodes & and #", () => {
  assert.strictEqual(encodeRepoPath("documents/STRUCTURE.md"), "documents/STRUCTURE.md")
  assert.strictEqual(encodeRepoPath("foo&bar.md"), "foo%26bar.md")
  assert.strictEqual(encodeRepoPath("packages/foo#bar/setup.md"), "packages/foo%23bar/setup.md")
})

test("resolveRepoHref walks above the Markdown file to a repo-relative path", () => {
  assert.deepStrictEqual(resolveRepoHref("README.md", "../../etc/passwd"), {
    pathFromRepoRoot: "etc/passwd",
    hash: "",
  })
})

test("resolveRepoHref decodes a percent-encoded href and keeps an invalid escape", () => {
  assert.deepStrictEqual(resolveRepoHref("README.md", "./foo%26bar.md"), {
    pathFromRepoRoot: "foo&bar.md",
    hash: "",
  })
  assert.deepStrictEqual(resolveRepoHref("README.md", "./%zz.md"), {
    pathFromRepoRoot: "%zz.md",
    hash: "",
  })
})

test("resolveRepoHref treats an empty href as the Markdown file itself", () => {
  assert.deepStrictEqual(resolveRepoHref("docs/README.md", ""), {
    pathFromRepoRoot: "docs/README.md",
    hash: "",
  })
})

test("resolveRepoHref keeps a hash-only href on the Markdown file", () => {
  assert.deepStrictEqual(resolveRepoHref("docs/README.md", "#overview"), {
    pathFromRepoRoot: "docs/README.md",
    hash: "#overview",
  })
})

test("resolveRepoHref keeps unicode path segments", () => {
  assert.deepStrictEqual(resolveRepoHref("README.md", "./файл.md"), {
    pathFromRepoRoot: "файл.md",
    hash: "",
  })
})
