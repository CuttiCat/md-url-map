import assert from "node:assert/strict"
import { test } from "node:test"
import { InvalidRepositoryUrlError } from "#bin/md-url-map/git/errors/InvalidRepositoryUrlError.ts"

test("fromUrl names the raw URL", () => {
  const error = InvalidRepositoryUrlError.fromUrl("not a url")

  assert.strictEqual(error.name, "InvalidRepositoryUrlError")
  assert.strictEqual(error.message, "Invalid repository URL: not a url")
})
