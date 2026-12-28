import assert from "node:assert/strict"
import { test } from "node:test"
import {
  InvalidRepositoryUrlError,
  MalformedRepositoryUrlError,
  UnknownGitHostError,
} from "#bin/md-url-map/git/errors/index.ts"
import { parseRepositoryUrl } from "#bin/md-url-map/git/parsing.ts"

test("parseRepositoryUrl reads a GitFlic https remote", () => {
  assert.deepStrictEqual(
    parseRepositoryUrl("https://gitflic.ru/project/cutticat-npm/uuids", undefined),
    {
      kind: "gitflic",
      origin: "https://gitflic.ru",
      owner: "cutticat-npm",
      project: "uuids",
    }
  )
})

test("parseRepositoryUrl strips git+ and .git from a GitFlic URL", () => {
  assert.deepStrictEqual(
    parseRepositoryUrl("git+https://gitflic.ru/project/cutticat-npm/uuids.git", undefined),
    {
      kind: "gitflic",
      origin: "https://gitflic.ru",
      owner: "cutticat-npm",
      project: "uuids",
    }
  )
})

test("parseRepositoryUrl reads GitHub https and ssh remotes", () => {
  assert.deepStrictEqual(parseRepositoryUrl("https://github.com/acme/app.git", undefined), {
    kind: "github",
    origin: "https://github.com",
    owner: "acme",
    repo: "app",
  })
  assert.deepStrictEqual(parseRepositoryUrl("git@github.com:acme/app.git", undefined), {
    kind: "github",
    origin: "https://github.com",
    owner: "acme",
    repo: "app",
  })
})

test("parseRepositoryUrl uses https origin for ssh://, git+ssh://, and git://", () => {
  const github = {
    kind: "github",
    origin: "https://github.com",
    owner: "acme",
    repo: "app",
  }

  assert.deepStrictEqual(parseRepositoryUrl("ssh://git@github.com/acme/app.git", undefined), github)
  assert.deepStrictEqual(
    parseRepositoryUrl("git+ssh://git@github.com/acme/app.git", undefined),
    github
  )
  assert.deepStrictEqual(parseRepositoryUrl("git://github.com/acme/app.git", undefined), github)
})

test("parseRepositoryUrl reads a GitFlic SSH clone without /project/", () => {
  assert.deepStrictEqual(
    parseRepositoryUrl("git@gitflic.ru:cutticat-npm/md-url-map.git", undefined),
    {
      kind: "gitflic",
      origin: "https://gitflic.ru",
      owner: "cutticat-npm",
      project: "md-url-map",
    }
  )
})

test("parseRepositoryUrl reads a nested GitLab project path", () => {
  assert.deepStrictEqual(
    parseRepositoryUrl("https://gitlab.com/group/sub/project.git", undefined),
    {
      kind: "gitlab",
      origin: "https://gitlab.com",
      projectPath: "group/sub/project",
    }
  )
})

test("parseRepositoryUrl honors --host on an unknown hostname", () => {
  assert.deepStrictEqual(parseRepositoryUrl("https://git.example.com/acme/app", "github"), {
    kind: "github",
    origin: "https://git.example.com",
    owner: "acme",
    repo: "app",
  })
})

test("parseRepositoryUrl throws UnknownGitHostError on an unknown host without --host", () => {
  assert.throws(
    () => parseRepositoryUrl("https://example.com/acme/app", undefined),
    UnknownGitHostError
  )
  assert.throws(
    () => parseRepositoryUrl("https://git.example.com/project/acme/app", undefined),
    UnknownGitHostError
  )
})

test("parseRepositoryUrl throws InvalidRepositoryUrlError on a malformed URL", () => {
  assert.throws(() => parseRepositoryUrl("not a url", undefined), InvalidRepositoryUrlError)
})

test("parseRepositoryUrl throws MalformedRepositoryUrlError on a GitFlic path", () => {
  assert.throws(
    () => parseRepositoryUrl("https://gitflic.ru/project/cutticat-npm", undefined),
    MalformedRepositoryUrlError
  )
})

test("parseRepositoryUrl throws MalformedRepositoryUrlError on a GitHub path", () => {
  assert.throws(
    () => parseRepositoryUrl("https://github.com/acme", undefined),
    MalformedRepositoryUrlError
  )
})

test("parseRepositoryUrl throws MalformedRepositoryUrlError on a GitLab path", () => {
  assert.throws(
    () => parseRepositoryUrl("https://gitlab.com/group", undefined),
    MalformedRepositoryUrlError
  )
})

test("parseRepositoryUrl keeps an http origin", () => {
  assert.deepStrictEqual(parseRepositoryUrl("http://github.com/acme/app.git", undefined), {
    kind: "github",
    origin: "http://github.com",
    owner: "acme",
    repo: "app",
  })
})

test("parseRepositoryUrl strips userinfo from the origin", () => {
  assert.deepStrictEqual(
    parseRepositoryUrl("https://user:token@github.com/acme/app.git", undefined),
    {
      kind: "github",
      origin: "https://github.com",
      owner: "acme",
      repo: "app",
    }
  )
})

test("parseRepositoryUrl strips a trailing .git/ suffix", () => {
  assert.deepStrictEqual(parseRepositoryUrl("https://github.com/acme/app.git/", undefined), {
    kind: "github",
    origin: "https://github.com",
    owner: "acme",
    repo: "app",
  })
})

test("parseRepositoryUrl reads GitFlic ssh:// with and without /project/", () => {
  const expected = {
    kind: "gitflic",
    origin: "https://gitflic.ru",
    owner: "cutticat-npm",
    project: "uuids",
  }

  assert.deepStrictEqual(
    parseRepositoryUrl("ssh://git@gitflic.ru/project/cutticat-npm/uuids.git", undefined),
    expected
  )
  assert.deepStrictEqual(
    parseRepositoryUrl("ssh://git@gitflic.ru/cutticat-npm/uuids.git", undefined),
    expected
  )
})

test("parseRepositoryUrl reads a GitLab SCP remote", () => {
  assert.deepStrictEqual(parseRepositoryUrl("git@gitlab.com:group/sub/app.git", undefined), {
    kind: "gitlab",
    origin: "https://gitlab.com",
    projectPath: "group/sub/app",
  })
})

test("parseRepositoryUrl reads git+http and a GitFlic URL without /project/", () => {
  assert.deepStrictEqual(parseRepositoryUrl("git+http://github.com/acme/app.git", undefined), {
    kind: "github",
    origin: "http://github.com",
    owner: "acme",
    repo: "app",
  })
  assert.deepStrictEqual(parseRepositoryUrl("https://gitflic.ru/cutticat-npm/uuids", undefined), {
    kind: "gitflic",
    origin: "https://gitflic.ru",
    owner: "cutticat-npm",
    project: "uuids",
  })
})

test("parseRepositoryUrl matches hostnames case-insensitively and trims whitespace", () => {
  assert.deepStrictEqual(parseRepositoryUrl("  https://GitHub.COM/Acme/App.git  ", undefined), {
    kind: "github",
    origin: "https://github.com",
    owner: "Acme",
    repo: "App",
  })
  assert.deepStrictEqual(parseRepositoryUrl("https://GitFlic.RU/project/o/p", undefined), {
    kind: "gitflic",
    origin: "https://gitflic.ru",
    owner: "o",
    project: "p",
  })
})

test("parseRepositoryUrl treats gist.github.com and extra path segments as owner/repo", () => {
  assert.deepStrictEqual(parseRepositoryUrl("https://gist.github.com/user/abc123", undefined), {
    kind: "github",
    origin: "https://gist.github.com",
    owner: "user",
    repo: "abc123",
  })
  assert.deepStrictEqual(parseRepositoryUrl("https://github.com/acme/app/tree/main", undefined), {
    kind: "github",
    origin: "https://github.com",
    owner: "acme",
    repo: "app",
  })
  assert.deepStrictEqual(parseRepositoryUrl("https://gitflic.ru/project/o/p/blob", undefined), {
    kind: "gitflic",
    origin: "https://gitflic.ru",
    owner: "o",
    project: "p",
  })
})

test("parseRepositoryUrl matches host via substring, including self-hosted names", () => {
  assert.deepStrictEqual(parseRepositoryUrl("https://github.company.com/acme/app", undefined), {
    kind: "github",
    origin: "https://github.company.com",
    owner: "acme",
    repo: "app",
  })
  assert.deepStrictEqual(parseRepositoryUrl("https://mygithub.com/acme/app", undefined), {
    kind: "github",
    origin: "https://mygithub.com",
    owner: "acme",
    repo: "app",
  })
})

test("parseRepositoryUrl honors a host override on a mismatched URL", () => {
  assert.deepStrictEqual(parseRepositoryUrl("https://github.com/acme/app", "gitflic"), {
    kind: "gitflic",
    origin: "https://github.com",
    owner: "acme",
    project: "app",
  })
})

test("parseRepositoryUrl rejects file:, missing SSH host, and a non-git SCP user", () => {
  assert.throws(
    () => parseRepositoryUrl("file:///tmp/repo.git", undefined),
    InvalidRepositoryUrlError
  )
  assert.throws(
    () => parseRepositoryUrl("ssh:///acme/app.git", undefined),
    InvalidRepositoryUrlError
  )
  assert.throws(
    () => parseRepositoryUrl("work@github.com:acme/app.git", undefined),
    InvalidRepositoryUrlError
  )
})

test("parseRepositoryUrl throws when a GitFlic SSH owner is the project prefix", () => {
  assert.throws(
    () => parseRepositoryUrl("git@gitflic.ru:project/uuids.git", undefined),
    MalformedRepositoryUrlError
  )
})

test("parseRepositoryUrl strips an uppercase .git suffix and a trailing slash on SCP", () => {
  assert.deepStrictEqual(parseRepositoryUrl("https://github.com/acme/app.GIT", undefined), {
    kind: "github",
    origin: "https://github.com",
    owner: "acme",
    repo: "app",
  })
  assert.deepStrictEqual(parseRepositoryUrl("git@github.com:acme/app.git/", undefined), {
    kind: "github",
    origin: "https://github.com",
    owner: "acme",
    repo: "app",
  })
})
