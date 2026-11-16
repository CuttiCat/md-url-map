/** Thrown when a repository URL path does not match the host layout. */
export class MalformedRepositoryUrlError extends Error {
  // Factories

  /**
   * @param pathname - URL pathname that does not match `/project/{owner}/{project}`
   *   or `/{owner}/{project}`.
   * @param options - Optional {@link ErrorOptions}, including `cause`.
   * @returns Error describing the expected GitFlic path.
   */
  static gitflic(pathname: string, options?: Readonly<ErrorOptions>): MalformedRepositoryUrlError {
    return new MalformedRepositoryUrlError(
      `GitFlic URL path must be /project/{owner}/{project} or /{owner}/{project}: ${pathname || "/"}`,
      options
    )
  }

  /**
   * @param pathname - URL pathname that does not match `/{owner}/{repo}`.
   * @param options - Optional {@link ErrorOptions}, including `cause`.
   * @returns Error describing the expected GitHub path.
   */
  static github(pathname: string, options?: Readonly<ErrorOptions>): MalformedRepositoryUrlError {
    return new MalformedRepositoryUrlError(
      `GitHub URL path must be /{owner}/{repo}: ${pathname || "/"}`,
      options
    )
  }

  /**
   * @param pathname - URL pathname that does not match `/{group}/{project}`.
   * @param options - Optional {@link ErrorOptions}, including `cause`.
   * @returns Error describing the expected GitLab path.
   */
  static gitlab(pathname: string, options?: Readonly<ErrorOptions>): MalformedRepositoryUrlError {
    return new MalformedRepositoryUrlError(
      `GitLab URL path must be /{group}/{project}: ${pathname || "/"}`,
      options
    )
  }

  // Fields

  override name = "MalformedRepositoryUrlError"

  // Constructor

  /**
   * @param message - Human-readable error message.
   * @param options - Optional {@link ErrorOptions}, including `cause`.
   */
  constructor(message: string, options?: Readonly<ErrorOptions>) {
    super(message, options)
  }
}
