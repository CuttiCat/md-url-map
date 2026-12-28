import assert from "node:assert/strict"
import { test } from "node:test"
import { MalformedRepositoryUrlError } from "#bin/md-url-map/git/errors/MalformedRepositoryUrlError.ts"

test("gitflic names the expected path layout", () => {
  const error = MalformedRepositoryUrlError.gitflic("/project/o")

  assert.strictEqual(error.name, "MalformedRepositoryUrlError")
  assert.match(error.message, /GitFlic/)
  assert.match(error.message, /\/project\/o/)
})

test("github names the expected path layout", () => {
  const error = MalformedRepositoryUrlError.github("/acme")

  assert.match(error.message, /GitHub/)
  assert.match(error.message, /\/acme/)
})

test("gitlab names the expected path layout", () => {
  const error = MalformedRepositoryUrlError.gitlab("/group")

  assert.match(error.message, /GitLab/)
  assert.match(error.message, /\/group/)
})
