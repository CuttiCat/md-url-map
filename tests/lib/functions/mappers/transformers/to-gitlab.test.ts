import assert from "node:assert/strict"
import { test } from "node:test"
import { toGitLab } from "#/functions/mappers/transformers/to-gitlab.ts"

test("toGitLab builds a path-style blob URL", () => {
  assert.strictEqual(
    toGitLab({
      projectPath: "cutticat-npm/md-url-map",
      ref: "main",
      file: "README.md",
    })("./documents/STRUCTURE.md", "other"),
    "https://gitlab.com/cutticat-npm/md-url-map/-/blob/main/documents/STRUCTURE.md"
  )
})

test("toGitLab uses a custom origin", () => {
  assert.strictEqual(
    toGitLab({
      projectPath: "group/sub/project",
      ref: "main",
      file: "README.md",
      origin: "https://gitlab.example.com/",
    })("./a.md", "other"),
    "https://gitlab.example.com/group/sub/project/-/blob/main/a.md"
  )
})

test("toGitLab encodes & in path segments", () => {
  assert.strictEqual(
    toGitLab({
      projectPath: "group/app",
      ref: "main",
      file: "README.md",
    })("./foo&bar.md", "other"),
    "https://gitlab.com/group/app/-/blob/main/foo%26bar.md"
  )
})

test("toGitLab encodes a slash in the ref", () => {
  assert.strictEqual(
    toGitLab({
      projectPath: "group/app",
      ref: "feature/x",
      file: "README.md",
    })("./a.md", "other"),
    "https://gitlab.com/group/app/-/blob/feature%2Fx/a.md"
  )
})

test("toGitLab builds a raw URL for an inline image", () => {
  assert.strictEqual(
    toGitLab({
      projectPath: "group/app",
      ref: "main",
      file: "README.md",
    })("./logo.png", "image"),
    "https://gitlab.com/group/app/-/raw/main/logo.png"
  )
})
