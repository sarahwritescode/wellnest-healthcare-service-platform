// An error we throw on purpose, with the HTTP status code to send back.
// The central error handler reads `status` and shows `message` to the client.
export class AppError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = "AppError";
  }
}
