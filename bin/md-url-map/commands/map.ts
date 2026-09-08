import { readFile, writeFile } from "node:fs/promises"
import path from "node:path"
import { stdin } from "node:process"
import { text } from "node:stream/consumers"
import type { FullyUndefinable } from "@cutticat/types"
import {
  pathFromGitRoot,
  UnknownGitHostError,
  type GitHost,
  type GitHostKind,
} from "../git/index.js"
import { mapBase, mapGit } from "../mapping.js"

/** CLI options for `md-url-map map`. */
export type MapOptions = FullyUndefinable<{
  /** Base URL for relative destinations (`new URL(href, base)`). */
  base: string
  /** Git host (`gitflic`, `github`, or `gitlab`). */
  host: GitHostKind
  /** Git ref (`main`, tag, …). */
  ref: string
  /** GitFlic / GitHub owner. */
  owner: string
  /** GitFlic project slug. */
  project: string
  /** GitHub repository name. */
  repo: string
  /** GitLab `group/project` path. */
  projectPath: string
  /** Markdown path from the git root. */
  file: string
  /** Host origin URL. */
  origin: string
  /** Write to this file instead of stdout. */
  output: string
  /** Overwrite the input file. */
  inPlace: boolean
}>

/** Result of `md-url-map map`. */
export type MapResult = {
  /** Rewritten Markdown. */
  next: string
  /** Path of this Markdown file (from the git root in `--host` mode). */
  file: string
  /** Whether any destination changed. */
  changed: boolean
}

/**
 * Rewrites relative destinations in a Markdown file or stdin.
 *
 * Writes `--output` or `--in-place`. When neither is set, only the result is
 * returned so the caller can print stdout.
 *
 * @param file - Markdown path, or omit / `-` to read stdin.
 * @param options - `--base` or `--host`, plus host fields and output mode.
 * @returns Rewritten Markdown, the file path used, and whether anything
 *   changed.
 */
export async function map(
  file: string | undefined,
  options: Readonly<MapOptions>
): Promise<MapResult> {
  assertMapMode(options)

  const fromStdin = file == null || file === "-"

  if (fromStdin) {
    if (file == null && stdin.isTTY)
      throw new Error("Missing Markdown file. Pass a path, or pipe stdin and --file.")

    return mapStdin(options)
  }

  return mapFile(file, options)
}

async function mapStdin(options: Readonly<MapOptions>): Promise<MapResult> {
  if (options.inPlace === true) throw new Error("--in-place requires a file path")
  if (options.base == null && (options.file == null || options.file === ""))
    throw new Error("--file is required when reading stdin")

  const source = await text(stdin)
  const file = options.file ?? ""
  const next = rewriteMarkdown(source, options, file)
  const changed = next !== source

  if (options.output != null) await writeFile(options.output, next)

  return { next, file, changed }
}

async function mapFile(inputPath: string, options: Readonly<MapOptions>): Promise<MapResult> {
  if (options.inPlace === true && options.output != null)
    throw new Error("--in-place and --output cannot be used together")

  const source = await readFile(inputPath, "utf8")
  const file = await markdownFilePath(inputPath, options)
  const next = rewriteMarkdown(source, options, file)
  const changed = next !== source

  if (options.inPlace === true) {
    if (changed) await writeFile(inputPath, next)
  } else if (options.output != null) {
    await writeFile(options.output, next)
  }

  return { next, file, changed }
}

function assertMapMode(options: Readonly<MapOptions>): void {
  if (options.base != null && options.host != null) {
    throw new Error("--base and --host cannot be used together")
  }

  if (options.base == null && options.host == null) {
    throw new Error("--host or --base is required")
  }
}

function rewriteMarkdown(source: string, options: Readonly<MapOptions>, file: string): string {
  if (options.base != null) return mapBase(source, options.base)
  return mapGit(source, targetFromMapOptions(options), options.ref ?? "main", file)
}

async function markdownFilePath(inputPath: string, options: Readonly<MapOptions>): Promise<string> {
  if (options.file != null && options.file !== "") return options.file
  if (options.base != null) return inputPath.replace(/^\.\//, "")

  const fromGit = await pathFromGitRoot(inputPath)
  if (fromGit != null) return fromGit
  if (path.isAbsolute(inputPath))
    throw new Error("Cannot infer --file from an absolute path; pass --file")

  return inputPath.replace(/^\.\//, "")
}

function targetFromMapOptions(options: Readonly<MapOptions>): GitHost {
  const { host } = options
  if (host == null) throw new Error("--host or --base is required")

  switch (host) {
    case "gitflic":
      if (options.owner == null) throw new Error("--owner is required")
      if (options.project == null) throw new Error("--project is required")

      return {
        kind: "gitflic",
        owner: options.owner,
        project: options.project,
        origin: options.origin,
      }

    case "github":
      if (options.owner == null) throw new Error("--owner is required")
      if (options.repo == null) throw new Error("--repo is required")

      return { kind: "github", owner: options.owner, repo: options.repo, origin: options.origin }

    case "gitlab":
      if (options.projectPath == null) throw new Error("--project-path is required")

      return { kind: "gitlab", projectPath: options.projectPath, origin: options.origin }

    default:
      host satisfies never
      throw UnknownGitHostError.fromHost(host)
  }
}
