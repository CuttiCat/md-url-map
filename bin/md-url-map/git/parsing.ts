import { toLowerCase, trim } from "@cutticat/text"
import {
  InvalidRepositoryUrlError,
  MalformedRepositoryUrlError,
  UnknownGitHostError,
} from "./errors/index.ts"
import { gitHosts } from "./constants.ts"
import type { GitHost, GitHostKind } from "./types.ts"

/**
 * Parses a git remote / npm `repository.url` into a host identity.
 *
 * Understands `https://`, `git+https://`, `git://`, `ssh://`, `git+ssh://`,
 * and `git@host:path`. `ssh:` / `git:` remotes use an `https://` origin.
 * Host is inferred from the hostname (`gitflic`, `github`, `gitlab`).
 *
 * GitFlic accepts `/project/{owner}/{project}` (HTTPS clone) and
 * `/{owner}/{project}` (SSH clone `git@gitflic.ru:owner/project`).
 *
 * @param raw - Repository URL from `package.json` or a remote.
 * @param hostOverride - Force gitflic, github, or gitlab when inference is wrong.
 * @returns Owner / project fields and the origin.
 */
export function parseRepositoryUrl(raw: string, hostOverride?: GitHostKind): GitHost {
  const url = normalizeGitUrl(raw)
  const { origin, pathname } = url
  const host = hostOverride ?? detectHost(url.hostname)

  switch (host) {
    case "gitflic":
      return parseGitflic(pathname, origin)

    case "github":
      return parseGithub(pathname, origin)

    case "gitlab":
      return parseGitlab(pathname, origin)

    default:
      host satisfies never
      throw UnknownGitHostError.fromHost(host)
  }
}

function normalizeGitUrl(raw: string): URL {
  let value = trim(raw) ?? ""
  if (value.startsWith("git+")) value = value.slice("git+".length)

  const [, host, repoPath] = /^git@([^:]+):(.+)$/.exec(value) ?? []
  if (host != null && repoPath != null) value = `https://${host}/${repoPath}`

  let url: URL
  try {
    url = new URL(value)
    url.pathname = url.pathname.replace(/\.git\/?$/i, "")
  } catch (cause) {
    throw InvalidRepositoryUrlError.fromUrl(raw, { cause })
  }

  if (url.protocol === "https:" || url.protocol === "http:") return url
  if ((url.protocol === "ssh:" || url.protocol === "git:") && url.hostname !== "")
    return new URL(`https://${url.hostname}${url.pathname}`)

  throw InvalidRepositoryUrlError.fromUrl(raw)
}

function detectHost(hostname: string): GitHostKind {
  hostname = toLowerCase(hostname)
  for (const host of gitHosts) if (hostname.includes(host)) return host
  throw UnknownGitHostError.fromHost(hostname)
}

function parseGitflic(pathname: string, origin: string): GitHost {
  const segments = splitPath(pathname)
  const [owner, project] =
    segments[0] === "project" ? [segments[1], segments[2]] : [segments[0], segments[1]]

  if (owner == null || project == null) throw MalformedRepositoryUrlError.gitflic(pathname)

  return { kind: "gitflic", origin, owner, project }
}

function parseGithub(pathname: string, origin: string): GitHost {
  const [owner, repo] = splitPath(pathname)

  if (owner == null || repo == null) throw MalformedRepositoryUrlError.github(pathname)

  return { kind: "github", origin, owner, repo }
}

function parseGitlab(pathname: string, origin: string): GitHost {
  const segments = splitPath(pathname)

  if (segments.length < 2) throw MalformedRepositoryUrlError.gitlab(pathname)

  return { kind: "gitlab", origin, projectPath: segments.join("/") }
}

function splitPath(pathname: string): string[] {
  return pathname.split("/").filter(segment => segment !== "")
}
