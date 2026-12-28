import assert from "node:assert/strict"
import { test } from "node:test"
import { UnknownGitHostError } from "#bin/md-url-map/git/errors/UnknownGitHostError.ts"

test("fromHost names the host", () => {
  const error = UnknownGitHostError.fromHost("example.com")

  assert.strictEqual(error.name, "UnknownGitHostError")
  assert.strictEqual(error.message, "Unknown git host: example.com")
})
