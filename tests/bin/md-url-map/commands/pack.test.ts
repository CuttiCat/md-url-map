import assert from "node:assert/strict"
import { readFile } from "node:fs/promises"
import path from "node:path"
import { test } from "node:test"
import { canAccess, createFileTree, withTempDir } from "@cutticat/fs-extras"
import { pack } from "#bin/md-url-map/commands/pack.ts"

test("pack rewrites README.md from package.json repository", async () => {
  await withTempDir(async root => {
    await createFileTree(root, {
      ".git": {},
      "package.json": JSON.stringify({
        name: "demo",
        repository: { type: "git", url: "https://gitflic.ru/project/cutticat-npm/uuids" },
      }),
      "README.md": ["[doc](./a.md)", "[here](#overview)"].join("\n"),
    })

    const result = await pack({
      directory: root,
      ref: "main",
      origin: undefined,
      file: undefined,
      readme: undefined,
      host: undefined,
    })

    assert.strictEqual(result.changed, true)
    assert.strictEqual(result.file, "README.md")

    const next = await readFile(path.join(root, "README.md"), "utf8")
    assert.ok(
      next.includes("](<https://gitflic.ru/project/cutticat-npm/uuids/blob?branch=main&file=a.md>)")
    )
    assert.ok(next.includes("[here](#overview)"))
  })
})

test("pack resolves nested package README paths from the git root", async () => {
  await withTempDir(async root => {
    const pkgDir = path.join(root, "packages", "plugin")
    await createFileTree(root, {
      ".git": {},
      packages: {
        plugin: {
          "package.json": JSON.stringify({
            name: "plugin",
            repository: "https://gitflic.ru/project/cutticat-npm/payload-monitor",
          }),
          "README.md": "[doc](../../documents/STRUCTURE.md)\n",
        },
      },
    })

    const result = await pack({
      directory: pkgDir,
      ref: "main",
      origin: undefined,
      file: undefined,
      readme: undefined,
      host: undefined,
    })

    assert.strictEqual(result.file, "packages/plugin/README.md")
    const next = await readFile(path.join(pkgDir, "README.md"), "utf8")
    assert.ok(next.includes("blob?branch=main&file=documents/STRUCTURE.md"))
  })
})

test("pack is a no-op when there are no relative destinations", async () => {
  await withTempDir(async root => {
    const source = "[site](https://example.com)\n"
    await createFileTree(root, {
      ".git": {},
      "package.json": JSON.stringify({
        repository: { url: "https://github.com/acme/app.git" },
      }),
      "README.md": source,
    })

    const result = await pack({
      directory: root,
      ref: "main",
      origin: undefined,
      file: undefined,
      readme: undefined,
      host: undefined,
    })

    assert.strictEqual(result.changed, false)
    assert.strictEqual(await readFile(path.join(root, "README.md"), "utf8"), source)
  })
})

test("pack rewrites README.md from a git+ssh repository URL", async () => {
  await withTempDir(async root => {
    await createFileTree(root, {
      ".git": {},
      "package.json": JSON.stringify({
        repository: { type: "git", url: "git+ssh://git@github.com/acme/app.git" },
      }),
      "README.md": "[doc](./a.md)\n",
    })

    await pack({
      directory: root,
      ref: "main",
      origin: undefined,
      file: undefined,
      readme: undefined,
      host: undefined,
    })

    assert.ok(
      (await readFile(path.join(root, "README.md"), "utf8")).includes(
        "](<https://github.com/acme/app/blob/main/a.md>)"
      )
    )
  })
})

test("pack throws without package.json repository", async () => {
  await withTempDir(async root => {
    await createFileTree(root, {
      "package.json": JSON.stringify({ name: "demo" }),
    })
    await assert.rejects(
      () =>
        pack({
          directory: root,
          ref: "main",
          origin: undefined,
          file: undefined,
          readme: undefined,
          host: undefined,
        }),
      /no repository URL/
    )
  })
})

test("pack throws without a git root when --file is omitted", async () => {
  await withTempDir(async root => {
    await createFileTree(root, {
      "package.json": JSON.stringify({
        repository: { url: "https://github.com/acme/app.git" },
      }),
      "README.md": "[doc](./a.md)\n",
    })
    await assert.rejects(
      () =>
        pack({
          directory: root,
          ref: "main",
          origin: undefined,
          file: undefined,
          readme: undefined,
          host: undefined,
        }),
      /Cannot find the git root/
    )
  })
})

test("pack uses --file when there is no git root", async () => {
  await withTempDir(async root => {
    await createFileTree(root, {
      "package.json": JSON.stringify({
        repository: { url: "https://github.com/acme/app.git" },
      }),
      "README.md": "[doc](./a.md)\n",
    })

    const result = await pack({
      directory: root,
      ref: "main",
      origin: undefined,
      file: "README.md",
      readme: undefined,
      host: undefined,
    })

    assert.strictEqual(result.changed, true)
    assert.ok(
      (await readFile(path.join(root, "README.md"), "utf8")).includes(
        "](<https://github.com/acme/app/blob/main/a.md>)"
      )
    )
  })
})

test("pack honors --host and --origin on an unknown hostname", async () => {
  await withTempDir(async root => {
    await createFileTree(root, {
      ".git": {},
      "package.json": JSON.stringify({
        repository: { url: "https://git.example.com/acme/app" },
      }),
      "README.md": "[doc](./a.md)\n",
    })

    await pack({
      directory: root,
      ref: "main",
      origin: "https://git.example.com",
      file: undefined,
      readme: undefined,
      host: "github",
    })

    assert.ok(
      (await readFile(path.join(root, "README.md"), "utf8")).includes(
        "](<https://git.example.com/acme/app/blob/main/a.md>)"
      )
    )
  })
})

test("pack rewrites a GitFlic SSH clone URL without /project/", async () => {
  await withTempDir(async root => {
    await createFileTree(root, {
      ".git": {},
      "package.json": JSON.stringify({
        repository: "git@gitflic.ru:cutticat-npm/uuids.git",
      }),
      "README.md": "[doc](./a.md)\n",
    })

    await pack({
      directory: root,
      ref: "main",
      origin: undefined,
      file: undefined,
      readme: undefined,
      host: undefined,
    })

    assert.ok(
      (await readFile(path.join(root, "README.md"), "utf8")).includes(
        "](<https://gitflic.ru/project/cutticat-npm/uuids/blob?branch=main&file=a.md>)"
      )
    )
  })
})

test("pack throws when README is missing", async () => {
  await withTempDir(async root => {
    await createFileTree(root, {
      ".git": {},
      "package.json": JSON.stringify({
        repository: { url: "https://github.com/acme/app.git" },
      }),
    })

    await assert.rejects(
      () =>
        pack({
          directory: root,
          ref: "main",
          origin: undefined,
          file: undefined,
          readme: undefined,
          host: undefined,
        }),
      /README not found/
    )
  })
})

test("pack rewrites image destinations", async () => {
  await withTempDir(async root => {
    await createFileTree(root, {
      ".git": {},
      "package.json": JSON.stringify({
        repository: { url: "https://github.com/acme/app.git" },
      }),
      "README.md": "![logo](./logo.png)\n",
    })

    await pack({
      directory: root,
      ref: "main",
      origin: undefined,
      file: undefined,
      readme: undefined,
      host: undefined,
    })

    assert.ok(
      (await readFile(path.join(root, "README.md"), "utf8")).includes(
        "](<https://github.com/acme/app/raw/main/logo.png>)"
      )
    )
  })
})

test("pack throws without package.json", async () => {
  await withTempDir(async root => {
    await createFileTree(root, {
      ".git": {},
      "README.md": "[doc](./a.md)\n",
    })

    await assert.rejects(
      () =>
        pack({
          directory: root,
          ref: "main",
          origin: undefined,
          file: undefined,
          readme: undefined,
          host: undefined,
        }),
      /No package.json/
    )
  })
})

test("pack --readme rewrites a non-default README path", async () => {
  await withTempDir(async root => {
    await createFileTree(root, {
      ".git": {},
      "package.json": JSON.stringify({
        repository: { url: "https://github.com/acme/app.git" },
      }),
      docs: { "README.md": "[doc](./a.md)\n" },
    })

    const result = await pack({
      directory: root,
      ref: "main",
      origin: undefined,
      file: undefined,
      readme: "docs/README.md",
      host: undefined,
    })

    assert.strictEqual(result.file, "docs/README.md")
    assert.ok(
      (await readFile(path.join(root, "docs", "README.md"), "utf8")).includes(
        "](<https://github.com/acme/app/blob/main/docs/a.md>)"
      )
    )
  })
})

test("pack rewrites a GitLab repository URL", async () => {
  await withTempDir(async root => {
    await createFileTree(root, {
      ".git": {},
      "package.json": JSON.stringify({
        repository: { url: "https://gitlab.com/group/app.git" },
      }),
      "README.md": "[doc](./a.md)\n",
    })

    await pack({
      directory: root,
      ref: "main",
      origin: undefined,
      file: undefined,
      readme: undefined,
      host: undefined,
    })

    assert.ok(
      (await readFile(path.join(root, "README.md"), "utf8")).includes(
        "](<https://gitlab.com/group/app/-/blob/main/a.md>)"
      )
    )
  })
})

test("pack saves the original README to .README.md.orig before rewriting", async () => {
  await withTempDir(async root => {
    const source = "# Demo\r\n\n[doc](./a.md) — draft\n"
    await createFileTree(root, {
      ".git": {},
      "package.json": JSON.stringify({
        repository: { url: "https://github.com/acme/app.git" },
      }),
      "README.md": source,
    })

    const result = await pack({
      directory: root,
      ref: "main",
      origin: undefined,
      file: undefined,
      readme: undefined,
      host: undefined,
    })

    assert.strictEqual(result.changed, true)
    assert.strictEqual(await readFile(path.join(root, ".README.md.orig"), "utf8"), source)
    assert.notStrictEqual(await readFile(path.join(root, "README.md"), "utf8"), source)
  })
})

test("pack writes no backup when nothing changes", async () => {
  await withTempDir(async root => {
    await createFileTree(root, {
      ".git": {},
      "package.json": JSON.stringify({
        repository: { url: "https://github.com/acme/app.git" },
      }),
      "README.md": "[site](https://example.com)\n",
    })

    const result = await pack({
      directory: root,
      ref: "main",
      origin: undefined,
      file: undefined,
      readme: undefined,
      host: undefined,
    })

    assert.strictEqual(result.changed, false)
    assert.strictEqual(await canAccess(path.join(root, ".README.md.orig")), false)
  })
})

test("pack refuses and changes nothing when a backup already exists", async () => {
  await withTempDir(async root => {
    const readme = "[doc](./a.md)\n"
    const stale = "stale backup\n"
    await createFileTree(root, {
      ".git": {},
      "package.json": JSON.stringify({
        repository: { url: "https://github.com/acme/app.git" },
      }),
      "README.md": readme,
      ".README.md.orig": stale,
    })

    await assert.rejects(
      () =>
        pack({
          directory: root,
          ref: "main",
          origin: undefined,
          file: undefined,
          readme: undefined,
          host: undefined,
        }),
      /README backup already exists: .*\.README\.md\.orig.*run md-url-map restore/
    )

    assert.strictEqual(await readFile(path.join(root, "README.md"), "utf8"), readme)
    assert.strictEqual(await readFile(path.join(root, ".README.md.orig"), "utf8"), stale)
  })
})

test("pack refuses a second run until the first one is restored", async () => {
  await withTempDir(async root => {
    await createFileTree(root, {
      ".git": {},
      "package.json": JSON.stringify({
        repository: { url: "https://github.com/acme/app.git" },
      }),
      "README.md": "[doc](./a.md)\n",
    })
    const options = {
      directory: root,
      ref: "main",
      origin: undefined,
      file: undefined,
      readme: undefined,
      host: undefined,
    }

    await pack(options)
    const packed = await readFile(path.join(root, "README.md"), "utf8")

    await assert.rejects(() => pack(options), /run md-url-map restore/)
    assert.strictEqual(await readFile(path.join(root, "README.md"), "utf8"), packed)
  })
})
