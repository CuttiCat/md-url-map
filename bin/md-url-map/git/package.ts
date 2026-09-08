import { trim } from "@cutticat/text"

/**
 * Reads `repository` from a `package.json` value.
 *
 * Accepts a string or `{ url }`. Empty strings are ignored.
 *
 * @param json - Parsed `package.json`.
 * @returns The repository URL, or `undefined` when missing.
 */
export function repositoryUrlFromPackage(json: unknown): string | undefined {
  if (json == null || typeof json !== "object") return undefined

  const repository = "repository" in json ? json.repository : undefined

  switch (typeof repository) {
    case "string":
      return trim(repository, true)

    case "object": {
      if (repository == null || !("url" in repository)) return undefined
      return typeof repository.url === "string" ? trim(repository.url, true) : undefined
    }

    default:
      return undefined
  }
}
