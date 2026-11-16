/** Thrown when the git host cannot be inferred or is not supported. */
export class UnknownGitHostError extends Error {
  // Factories

  /**
   * @param options - Optional {@link ErrorOptions}, including `cause`.
   * @returns Error with the message `Unknown git host`.
   */
  static default(options?: Readonly<ErrorOptions>): UnknownGitHostError {
    return new UnknownGitHostError("Unknown git host", options)
  }

  /**
   * @param host - Hostname or host kind that was not recognized.
   * @param options - Optional {@link ErrorOptions}, including `cause`.
   * @returns Error with the message `Unknown git host: ${host}`.
   */
  static fromHost(host: string, options?: Readonly<ErrorOptions>): UnknownGitHostError {
    return new UnknownGitHostError(`Unknown git host: ${host}`, options)
  }

  // Fields

  override name = "UnknownGitHostError"

  // Constructor

  /**
   * @param message - Human-readable error message.
   * @param options - Optional {@link ErrorOptions}, including `cause`.
   */
  constructor(message: string, options?: Readonly<ErrorOptions>) {
    super(message, options)
  }
}
