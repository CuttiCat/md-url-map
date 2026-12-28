import assert from "node:assert/strict"
import { readFile } from "node:fs/promises"
import path from "node:path"
import { test } from "node:test"
import { createFileTree, withTempDir } from "@cutticat/fs-extras"
import { map } from "#bin/md-url-map/commands/map.ts"

test("map writes --output and infers --file from the git root", async () => {
  await withTempDir(async root => {
    await createFileTree(root, {
      ".git": {},
      "README.md": "[doc](./a.md)\n",
    })

    const input = path.join(root, "README.md")
    const output = path.join(root, "out.md")
    const result = await map(input, {
      host: "gitflic",
      owner: "o",
      project: "p",
      ref: "main",
      output,
    })

    assert.strictEqual(result.file, "README.md")
    assert.strictEqual(result.changed, true)
    assert.strictEqual(await readFile(input, "utf8"), "[doc](./a.md)\n")
    assert.ok(
      (await readFile(output, "utf8")).includes(
        "](<https://gitflic.ru/project/o/p/blob?branch=main&file=a.md>)"
      )
    )
  })
})

test("map --in-place overwrites the input", async () => {
  await withTempDir(async root => {
    await createFileTree(root, {
      ".git": {},
      "README.md": "[doc](./a.md)\n",
    })

    const input = path.join(root, "README.md")
    await map(input, {
      host: "github",
      owner: "acme",
      repo: "app",
      ref: "main",
      inPlace: true,
    })

    assert.ok(
      (await readFile(input, "utf8")).includes("](<https://github.com/acme/app/blob/main/a.md>)")
    )
  })
})

test("map rejects --in-place together with --output", async () => {
  await assert.rejects(
    () =>
      map("README.md", {
        host: "gitflic",
        owner: "o",
        project: "p",
        ref: "main",
        file: "README.md",
        output: "out.md",
        inPlace: true,
      }),
    /cannot be used together/
  )
})

test("map --base rewrites relative hrefs without git", async () => {
  await withTempDir(async root => {
    await createFileTree(root, {
      "README.md": "[doc](./a.md)\n",
    })

    const input = path.join(root, "README.md")
    const output = path.join(root, "out.md")
    const result = await map(input, {
      base: "https://example.com/docs/README.md",
      output,
    })

    assert.strictEqual(result.changed, true)
    assert.strictEqual(await readFile(input, "utf8"), "[doc](./a.md)\n")
    assert.ok((await readFile(output, "utf8")).includes("](<https://example.com/docs/a.md>)"))
  })
})

test("map rejects --base together with --host", async () => {
  await assert.rejects(
    () =>
      map("README.md", {
        base: "https://example.com/docs/README.md",
        host: "gitflic",
        owner: "o",
        project: "p",
        ref: "main",
      }),
    /cannot be used together/
  )
})

test("map rejects when neither --host nor --base is set", async () => {
  await assert.rejects(() => map("README.md", {}), /--host or --base is required/)
})

test("map throws on an absolute path without git when --file is omitted", async () => {
  await withTempDir(async root => {
    await createFileTree(root, { "README.md": "[doc](./a.md)\n" })
    await assert.rejects(
      () =>
        map(path.join(root, "README.md"), {
          host: "gitflic",
          owner: "o",
          project: "p",
          ref: "main",
        }),
      /Cannot infer --file/
    )
  })
})

test("map --base --in-place overwrites the input without git", async () => {
  await withTempDir(async root => {
    await createFileTree(root, { "README.md": "[doc](./a.md)\n" })
    const input = path.join(root, "README.md")

    await map(input, {
      base: "https://example.com/docs/README.md",
      inPlace: true,
    })

    assert.ok((await readFile(input, "utf8")).includes("](<https://example.com/docs/a.md>)"))
  })
})

test("map honors --file over git inference", async () => {
  await withTempDir(async root => {
    await createFileTree(root, {
      ".git": {},
      "README.md": "[doc](./a.md)\n",
    })

    const result = await map(path.join(root, "README.md"), {
      host: "gitflic",
      owner: "o",
      project: "p",
      ref: "main",
      file: "docs/README.md",
    })

    assert.strictEqual(result.file, "docs/README.md")
    assert.ok(result.next.includes("file=docs/a.md"))
  })
})

test("map requires host-specific flags", async () => {
  await withTempDir(async root => {
    await createFileTree(root, { "README.md": "[doc](./a.md)\n" })
    const input = path.join(root, "README.md")

    await assert.rejects(
      () => map(input, { host: "gitflic", project: "p", file: "README.md" }),
      /--owner/
    )
    await assert.rejects(
      () => map(input, { host: "gitflic", owner: "o", file: "README.md" }),
      /--project/
    )
    await assert.rejects(
      () => map(input, { host: "github", owner: "o", file: "README.md" }),
      /--repo/
    )
    await assert.rejects(
      () => map(input, { host: "github", repo: "r", file: "README.md" }),
      /--owner/
    )
    await assert.rejects(() => map(input, { host: "gitlab", file: "README.md" }), /--project-path/)
  })
})

test("map rejects --in-place on stdin", async () => {
  await assert.rejects(
    () =>
      map("-", {
        host: "gitflic",
        owner: "o",
        project: "p",
        file: "README.md",
        inPlace: true,
      }),
    /--in-place requires a file path/
  )
})

test("map requires --file when reading stdin in --host mode", async () => {
  await assert.rejects(
    () => map("-", { host: "gitflic", owner: "o", project: "p" }),
    /--file is required when reading stdin/
  )
  await assert.rejects(
    () => map("-", { host: "gitflic", owner: "o", project: "p", file: "" }),
    /--file is required when reading stdin/
  )
})

test("map --host gitlab writes blob URLs and defaults ref to main", async () => {
  await withTempDir(async root => {
    await createFileTree(root, {
      ".git": {},
      "README.md": "[doc](./a.md)\n",
    })

    const result = await map(path.join(root, "README.md"), {
      host: "gitlab",
      projectPath: "group/app",
      origin: "https://gitlab.example.com",
    })

    assert.ok(result.next.includes("](<https://gitlab.example.com/group/app/-/blob/main/a.md>)"))
  })
})

test("map --in-place is a no-op when nothing changes", async () => {
  await withTempDir(async root => {
    const source = "[site](https://example.com)\n"
    await createFileTree(root, {
      ".git": {},
      "README.md": source,
    })

    const input = path.join(root, "README.md")
    const result = await map(input, {
      host: "github",
      owner: "acme",
      repo: "app",
      inPlace: true,
    })

    assert.strictEqual(result.changed, false)
    assert.strictEqual(await readFile(input, "utf8"), source)
  })
})
