import assert from "node:assert/strict"
import { test } from "node:test"
import { map } from "#/functions/map.ts"

test("map reports inline images separately from links and definitions", () => {
  const seen: string[] = []

  map(
    "![shot](./a.png)\n\n[doc](./a.md)\n\n[id]: ./b.png\n\n[![alt](./c.png)](./d.md)",
    (href, type) => {
      seen.push(`${type}:${href}`)
      return href
    }
  )

  assert.deepStrictEqual(seen, [
    "image:./a.png",
    "other:./a.md",
    "other:./b.png",
    "image:./c.png",
    "other:./d.md",
  ])
})

test("map maps relative, absolute, and hash destinations", () => {
  const input = [
    "See [structure](./documents/STRUCTURE.md) and ![shot](./shot.png).",
    "",
    "Stay [here](#overview) and [out](https://example.com).",
  ].join("\n")

  const output = map(input, href => `MAP:${href}`)

  assert.match(output, /\[structure\]\(<MAP:\.\/documents\/STRUCTURE\.md>\)/)
  assert.match(output, /!\[shot\]\(<MAP:\.\/shot\.png>\)/)
  assert.match(output, /\[here\]\(<MAP:#overview>\)/)
  assert.match(output, /\[out\]\(<MAP:https:\/\/example\.com>\)/)
})

test("map leaves a destination unchanged when the mapper returns it", () => {
  const input = "[out](https://example.com)"
  const output = map(input, href => href)
  assert.strictEqual(output, "[out](https://example.com)")
})

test("map rewrites reference definitions", () => {
  const input = "[label][id]\n\n[id]: ./docs/a.md"
  const output = map(input, () => "https://files.test/docs/a.md")
  assert.strictEqual(output, "[label][id]\n\n[id]: <https://files.test/docs/a.md>")
})

test("map writes destinations in angle brackets", () => {
  const input = "[a](<./x.md>)"
  const output = map(input, () => "https://files.test/x.md")
  assert.strictEqual(output, "[a](<https://files.test/x.md>)")
})

test("map ignores destinations inside code", () => {
  const input = "Use `./x.md` and:\n\n```md\n[no](./x.md)\n```\n\n[yes](./y.md)\n"
  const output = map(input, href => `ABS:${href}`)
  assert.ok(output.includes("`./x.md`"))
  assert.ok(output.includes("[no](./x.md)"))
  assert.ok(output.includes("[yes](<ABS:./y.md>)"))
})

test("map preserves titles and surrounding text", () => {
  const input = '[a](./x.md "Title")'
  const output = map(input, () => "https://files.test/x.md")
  assert.strictEqual(output, '[a](<https://files.test/x.md> "Title")')
})

test("map keeps spaces inside angle brackets", () => {
  const input = "[a](./x.md)"
  const output = map(input, () => "https://files.test/my file.md")
  assert.strictEqual(output, "[a](<https://files.test/my file.md>)")
})

test("map leaves an empty document unchanged", () => {
  assert.strictEqual(
    map("", href => `MAP:${href}`),
    ""
  )
})

test("map rewrites several destinations in one line", () => {
  const output = map("[a](./x.md) and [b](./y.md)", href => `MAP:${href}`)
  assert.strictEqual(output, "[a](<MAP:./x.md>) and [b](<MAP:./y.md>)")
})

test("map preserves titles on reference definitions", () => {
  const output = map('[id]: ./a.md "Title"', () => "https://files.test/a.md")
  assert.strictEqual(output, '[id]: <https://files.test/a.md> "Title"')
})

test("map ignores CommonMark autolinks and HTML hrefs", () => {
  const input = 'See <https://example.com> and <a href="./x.md">n</a>. [yes](./y.md)'
  const output = map(input, href => `MAP:${href}`)
  assert.ok(output.includes("<https://example.com>"))
  assert.ok(output.includes('<a href="./x.md">'))
  assert.ok(output.includes("[yes](<MAP:./y.md>)"))
})

test("map ignores indented code blocks", () => {
  const output = map("    [no](./x.md)\n\n[yes](./y.md)\n", href => `MAP:${href}`)
  assert.ok(output.includes("[no](./x.md)"))
  assert.ok(output.includes("[yes](<MAP:./y.md>)"))
})

test("map unescapes backslashes in destinations", () => {
  const output = map("[a](./foo\\(bar\\).md)", href => `MAP:${href}`)
  assert.strictEqual(output, "[a](<MAP:./foo(bar).md>)")
})

test("map leaves empty parentheses destinations unchanged", () => {
  assert.strictEqual(
    map("[a]()", href => `MAP:${href}`),
    "[a]()"
  )
})

test("map rewrites empty angle-bracket destinations", () => {
  assert.strictEqual(
    map("[a](<>)", href => `MAP:${href}`),
    "[a](<MAP:>)"
  )
})

test("map rewrites shortcut and collapsed reference definitions", () => {
  assert.strictEqual(
    map("[label]\n\n[label]: ./a.md", href => `MAP:${href}`),
    "[label]\n\n[label]: <MAP:./a.md>"
  )
  assert.strictEqual(
    map("[label][]\n\n[label]: ./a.md", href => `MAP:${href}`),
    "[label][]\n\n[label]: <MAP:./a.md>"
  )
})

test("map ignores destinations inside HTML comments", () => {
  const output = map("<!-- [no](./x.md) -->\n\n[yes](./y.md)", href => `MAP:${href}`)
  assert.ok(output.includes("<!-- [no](./x.md) -->"))
  assert.ok(output.includes("[yes](<MAP:./y.md>)"))
})

test("map preserves CRLF around a rewritten destination", () => {
  assert.strictEqual(
    map("[a](./x.md)\r\n", href => `MAP:${href}`),
    "[a](<MAP:./x.md>)\r\n"
  )
})

test("map does not decode HTML entities in destinations", () => {
  assert.strictEqual(
    map("[a](./x.md&#41;)", href => `MAP:${href}`),
    "[a](<MAP:./x.md&#41;>)"
  )
})
