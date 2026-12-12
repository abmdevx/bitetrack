import { ApiError } from "@/utils/ApiError";
import { ApiResponse, fail, ok } from "@/utils/ApiResponse";

export const UNEXPECTED_ERROR_MESSAGE = "Something went wrong. Please try again.";

/**
 * Wraps an async function so it never throws.
 *  - returns   -> { success: true, data }
 *  - throws    -> { success: false, message }
 * Known errors (ApiError) keep their message; anything else becomes a generic one.
 */
export function asyncHandler<Args extends unknown[], T>(
  fn: (...args: Args) => Promise<T>,
): (...args: Args) => Promise<ApiResponse<T>> {
  return async (...args: Args) => {
    try {
      return ok(await fn(...args));
    } catch (error: unknown) {
      if (error instanceof ApiError) return fail(error.message, error.code);

      // Unknown failure: log it for the developer, show a generic message to the user.
      if (typeof __DEV__ !== "undefined" && __DEV__) console.error(error);
      return fail(UNEXPECTED_ERROR_MESSAGE);
    }
  };
}