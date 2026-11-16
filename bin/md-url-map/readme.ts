import path from "node:path"

/** README path inside a package when `--readme` is omitted. */
export const defaultReadme: string = "README.md"

/**
 * Absolute README path of a package.
 *
 * @param directory - Package directory.
 * @param readme - README path relative to the package. Defaults to {@link defaultReadme}.
 * @returns The absolute README path.
 */
export function resolveReadmePath(directory: string, readme: string = defaultReadme): string {
  return path.resolve(directory, readme)
}

/**
 * Path of the backup `pack` writes before rewriting a README: `.README.md.orig`
 * next to `README.md`.
 *
 * The name must not start with `README`: npm and pnpm always pack root
 * `README*` files, even with `files` in `package.json`. `*.orig` is in their
 * default ignore list, so the backup never reaches the tarball.
 *
 * @param readmePath - README path.
 * @returns The backup path in the same directory.
 */
export function readmeBackupPath(readmePath: string): string {
  return path.join(path.dirname(readmePath), `.${path.basename(readmePath)}.orig`)
}
