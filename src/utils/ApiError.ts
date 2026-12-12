/**
 * An error whose message is safe to show to the user.
 * Services throw it; `asyncHandler` catches it and turns it into a failed response.
 */
export class ApiError extends Error {
  readonly code?: string;
  readonly status?: number;

  constructor(message: string, code?: string, status?: number) {
    super(message);
    this.name = "ApiError";
    this.code = code;
    this.status = status;
    // Keeps `instanceof ApiError` reliable when classes are compiled down.
    Object.setPrototypeOf(this, ApiError.prototype);
  }
}