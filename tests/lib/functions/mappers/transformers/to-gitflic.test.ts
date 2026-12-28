import assert from "node:assert/strict"
import { test } from "node:test"
import { map } from "#/functions/map.ts"
import { toGitFlic } from "#/functions/mappers/transformers/to-gitflic.ts"
import { when } from "#/functions/mappers/when.ts"
import { isRelative } from "#/functions/predicates/is-relative.ts"

test("map(md, when(isRelative, toGitFlic)) rewrites relative docs and keeps hash and https", () => {
  const markdown = [
    "[structure](documents/STRUCTURE.md)",
    "[here](#overview)",
    "[site](https://example.com)",
  ].join("\n")

  const output = map(
    markdown,
    when(
      isRelative,
      toGitFlic({
        owner: "cutticat-npm",
        project: "uuids",
        ref: "main",
        file: "README.md",
      })
    )
  )

  assert.ok(
    output.includes(
      "](<https://gitflic.ru/project/cutticat-npm/uuids/blob?branch=main&file=documents/STRUCTURE.md>)"
    )
  )
  assert.ok(output.includes("[here](#overview)"))
  assert.ok(output.includes("[site](https://example.com)"))
})

test("toGitFlic resolves hrefs from a nested package README", () => {
  const mapper = toGitFlic({
    owner: "cutticat-npm",
    project: "payload-monitor",
    ref: "main",
    file: "packages/plugin/README.md",
  })

  assert.strictEqual(
    mapper("../../documents/STRUCTURE.md", "other"),
    "https://gitflic.ru/project/cutticat-npm/payload-monitor/blob?branch=main&file=documents/STRUCTURE.md"
  )
  assert.strictEqual(
    mapper("./setup.md#install", "other"),
    "https://gitflic.ru/project/cutticat-npm/payload-monitor/blob?branch=main&file=packages/plugin/setup.md#install"
  )
})

test("toGitFlic encodes & in the file query", () => {
  const mapper = toGitFlic({
    owner: "o",
    project: "p",
    ref: "main",
    file: "README.md",
  })

  assert.strictEqual(
    mapper("./foo&bar.md", "other"),
    "https://gitflic.ru/project/o/p/blob?branch=main&file=foo%26bar.md"
  )
})

test("toGitFlic encodes # from a directory name in the file query", () => {
  assert.strictEqual(
    toGitFlic({
      owner: "o",
      project: "p",
      ref: "main",
      file: "packages/foo#bar/README.md",
    })("./setup.md", "other"),
    "https://gitflic.ru/project/o/p/blob?branch=main&file=packages/foo%23bar/setup.md"
  )
})

test("toGitFlic uses a custom origin and strips a trailing slash", () => {
  assert.strictEqual(
    toGitFlic({
      owner: "o",
      project: "p",
      ref: "main",
      file: "README.md",
      origin: "https://gitflic.example.com/",
    })("./a.md", "other"),
    "https://gitflic.example.com/project/o/p/blob?branch=main&file=a.md"
  )
})

test("toGitFlic encodes a slash in the ref and a space in the file", () => {
  assert.strictEqual(
    toGitFlic({ owner: "o", project: "p", ref: "feature/x", file: "README.md" })(
      "./my file.md",
      "other"
    ),
    "https://gitflic.ru/project/o/p/blob?branch=feature%2Fx&file=my%20file.md"
  )
})

test("toGitFlic builds a raw URL for an inline image", () => {
  assert.strictEqual(
    toGitFlic({ owner: "o", project: "p", ref: "main", file: "README.md" })("./logo.png", "image"),
    "https://gitflic.ru/project/o/p/blob/raw?branch=main&file=logo.png"
  )
})
