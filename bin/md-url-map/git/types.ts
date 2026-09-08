import type { FullyUndefinable } from "@cutticat/types"

/** Host transformer selected by the CLI. */
export type GitHostKind = GitHost["kind"]

/** Host identity used to build a Markdown destination mapper. */
export type GitHost = GitFlicHost | GitHubHost | GitLabHost

/** GitFlic identity parsed from a repository URL or `--owner` / `--project`. */
export type GitFlicHost = {
  /** Host kind. */
  kind: "gitflic"
  /** GitFlic owner (company, team, or user). */
  owner: string
  /** GitFlic project slug. */
  project: string
} & FullyUndefinable<{
  /** Origin URL. Defaults to `https://gitflic.ru` when omitted. */
  origin: string
}>

/** GitHub identity parsed from a repository URL or `--owner` / `--repo`. */
export type GitHubHost = {
  /** Host kind. */
  kind: "github"
  /** GitHub owner (user or organization). */
  owner: string
  /** Repository name. */
  repo: string
} & FullyUndefinable<{
  /** Origin URL. Defaults to `https://github.com` when omitted. */
  origin: string
}>

/** GitLab identity parsed from a repository URL or `--project-path`. */
export type GitLabHost = {
  /** Host kind. */
  kind: "gitlab"
  /** Group and project, e.g. `cutticat-npm/md-url-map`. */
  projectPath: string
} & FullyUndefinable<{
  /** Origin URL. Defaults to `https://gitlab.com` when omitted. */
  origin: string
}>
