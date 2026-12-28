import assert from "node:assert/strict"
import { test } from "node:test"
import { createGitMapper, mapBase, mapGit } from "#bin/md-url-map/mapping.ts"

test("mapBase rewrites relative destinations and leaves hash and https", () => {
  const output = mapBase(
    ["[doc](./a.md)", "[here](#overview)", "[site](https://example.com)"].join("\n"),
    "https://example.com/docs/README.md"
  )

  assert.ok(output.includes("](<https://example.com/docs/a.md>)"))
  assert.ok(output.includes("[here](#overview)"))
  assert.ok(output.includes("[site](https://example.com)"))
})

test("mapGit rewrites relative destinations and leaves hash and https", () => {
  const output = mapGit(
    ["[doc](./a.md)", "[here](#overview)", "[site](https://example.com)"].join("\n"),
    { kind: "gitflic", owner: "o", project: "p" },
    "main",
    "README.md"
  )

  assert.ok(output.includes("](<https://gitflic.ru/project/o/p/blob?branch=main&file=a.md>)"))
  assert.ok(output.includes("[here](#overview)"))
  assert.ok(output.includes("[site](https://example.com)"))
})

test("createGitMapper uses GitHub blob URLs", () => {
  const mapper = createGitMapper(
    { kind: "github", owner: "acme", repo: "app" },
    "main",
    "README.md"
  )

  assert.strictEqual(mapper("./a.md", "other"), "https://github.com/acme/app/blob/main/a.md")
  assert.strictEqual(mapper("./logo.png", "image"), "https://github.com/acme/app/raw/main/logo.png")
})

test("createGitMapper uses GitLab blob URLs", () => {
  const mapper = createGitMapper(
    { kind: "gitlab", projectPath: "group/app" },
    "v1.0.0",
    "docs/guide.md"
  )

  assert.strictEqual(
    mapper("../schema.md", "other"),
    "https://gitlab.com/group/app/-/blob/v1.0.0/schema.md"
  )
})

test("createGitMapper passes a custom origin", () => {
  const mapper = createGitMapper(
    {
      kind: "gitflic",
      owner: "o",
      project: "p",
      origin: "https://gitflic.example.com/",
    },
    "main",
    "README.md"
  )

  assert.strictEqual(
    mapper("./a.md", "other"),
    "https://gitflic.example.com/project/o/p/blob?branch=main&file=a.md"
  )
})

test("mapGit is a no-op on already rewritten blob URLs", () => {
  const source = mapGit(
    "[doc](./a.md)\n",
    { kind: "gitflic", owner: "o", project: "p" },
    "main",
    "README.md"
  )

  assert.strictEqual(
    mapGit(source, { kind: "gitflic", owner: "o", project: "p" }, "main", "README.md"),
    source
  )
})

test("createGitMapper ignores a blank origin", () => {
  const mapper = createGitMapper(
    { kind: "github", owner: "acme", repo: "app", origin: "  " },
    "main",
    "README.md"
  )

  assert.strictEqual(mapper("./a.md", "other"), "https://github.com/acme/app/blob/main/a.md")
})

test("mapGit treats a scheme-less www href as a repo path", () => {
  const output = mapGit(
    "[a](www.example.com/x)\n",
    { kind: "gitflic", owner: "o", project: "p" },
    "main",
    "README.md"
  )

  assert.ok(output.includes("file=www.example.com/x"))
})

test("mapGit resolves a query-only href to the Markdown file", () => {
  const output = mapGit(
    "[a](?foo=1)\n",
    { kind: "gitflic", owner: "o", project: "p" },
    "main",
    "README.md"
  )

  assert.ok(output.includes("file=README.md"))
})
