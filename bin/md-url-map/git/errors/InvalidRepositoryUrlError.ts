/** Thrown when a repository URL cannot be parsed. */
export class InvalidRepositoryUrlError extends Error {
  // Factories

  /**
   * @param options - Optional {@link ErrorOptions}, including `cause`.
   * @returns Error with the message `Invalid repository URL`.
   */
  static default(options?: Readonly<ErrorOptions>): InvalidRepositoryUrlError {
    return new InvalidRepositoryUrlError("Invalid repository URL", options)
  }

  /**
   * @param url - Raw repository URL that failed to parse.
   * @param options - Optional {@link ErrorOptions}, including `cause`.
   * @returns Error with the message `Invalid repository URL: ${url}`.
   */
  static fromUrl(url: string, options?: Readonly<ErrorOptions>): InvalidRepositoryUrlError {
    return new InvalidRepositoryUrlError(`Invalid repository URL: ${url}`, options)
  }

  // Fields

  override name = "InvalidRepositoryUrlError"

  // Constructor

  /**
   * @param message - Human-readable error message.
   * @param options - Optional {@link ErrorOptions}, including `cause`.
   */
  constructor(message: string, options?: Readonly<ErrorOptions>) {
    super(message, options)
  }
}
