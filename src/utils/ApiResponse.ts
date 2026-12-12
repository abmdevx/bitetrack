/** What every service call resolves to: either data, or a user-friendly message. */
export type ApiSuccess<T> = { success: true; data: T; message?: string };
export type ApiFailure = { success: false; message: string; code?: string };
export type ApiResponse<T = void> = ApiSuccess<T> | ApiFailure;

export function ok<T>(data: T, message?: string): ApiSuccess<T> {
  return { success: true, data, message };
}

export function fail(message: string, code?: string): ApiFailure {
  return { success: false, message, code };
}