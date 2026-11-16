import { trim } from "@cutticat/text"
import {
  isRelative,
  map,
  toBase,
  toGitFlic,
  toGitHub,
  toGitLab,
  when,
  type HrefMapper,
} from "#/index.ts"
import { UnknownGitHostError, type GitHost } from "./git/index.ts"

/**
 * Rewrites relative Markdown destinations against a document URL.
 *
 * @param markdown - Source Markdown.
 * @param base - Base URL of the Markdown file, as if opened in a browser.
 * @returns The rewritten Markdown.
 */
export function mapBase(markdown: string, base: string | URL): string {
  return map(markdown, when(isRelative, toBase({ base })))
}

/**
 * Rewrites relative Markdown destinations for a git host.
 *
 * @param markdown - Source Markdown.
 * @param target - Host identity.
 * @param ref - Git ref (`main`, tag, …).
 * @param file - Path of this Markdown file from the git root.
 * @returns The rewritten Markdown.
 */
export function mapGit(
  markdown: string,
  target: Readonly<GitHost>,
  ref: string,
  file: string
): string {
  return map(markdown, when(isRelative, createGitMapper(target, ref, file)))
}

/**
 * Builds `toGitFlic`, `toGitHub`, or `toGitLab` for the target host.
 *
 * @param target - Host identity.
 * @param ref - Git ref.
 * @param file - Path of the Markdown file from the git root.
 * @returns `toGitFlic`, `toGitHub`, or `toGitLab` for the target host.
 */
export function createGitMapper(target: Readonly<GitHost>, ref: string, file: string): HrefMapper {
  const { kind } = target

  switch (kind) {
    case "gitflic":
      return toGitFlic({
        owner: target.owner,
        project: target.project,
        ref,
        file,
        ...originOption(target.origin),
      })

    case "github":
      return toGitHub({
        owner: target.owner,
        repo: target.repo,
        ref,
        file,
        ...originOption(target.origin),
      })

    case "gitlab":
      return toGitLab({
        projectPath: target.projectPath,
        ref,
        file,
        ...originOption(target.origin),
      })

    default:
      kind satisfies never
      throw UnknownGitHostError.fromHost(kind)
  }

  function originOption(origin: string | undefined): { origin: string } | Record<string, never> {
    const next = trim(origin, true)
    return next == null ? {} : { origin: next }
  }
}
