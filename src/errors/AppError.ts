// An error we throw on purpose, with the HTTP status the client should get.
export class AppError extends Error {
  constructor(
    public statusCode: number,
    message: string,
    public details?: unknown,
  ) {
    super(message)
    this.name = "AppError"
  }
}

export const notFound = (what: string) => new AppError(404, `${what} not found`)
