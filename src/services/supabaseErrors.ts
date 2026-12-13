import type { AuthError, PostgrestError } from "@supabase/supabase-js";

import { ApiError } from "@/utils/ApiError";

const GENERIC = "Something went wrong. Please try again.";

/** Turns a Supabase auth error into an ApiError with a message a user can understand. */
export function fromAuthError(error: AuthError): ApiError {
  const code = error.code;

  switch (code) {
    case "invalid_credentials":
      return new ApiError("Incorrect email or password.", code, error.status);
    case "email_not_confirmed":
      return new ApiError("Please confirm your email first. Check your inbox for the link.", code, error.status);
    case "user_already_exists":
    case "email_exists":
      return new ApiError("An account with this email already exists.", code, error.status);
    case "weak_password":
      return new ApiError("That password is too weak. Try a longer one.", code, error.status);
    case "over_request_rate_limit":
    case "over_email_send_rate_limit":
      return new ApiError("Too many attempts. Please wait a moment and try again.", code, error.status);
    case "signup_disabled":
      return new ApiError("Sign up is currently turned off.", code, error.status);
  }

  if (error.name === "AuthRetryableFetchError") {
    return new ApiError("Can't reach the server. Check your internet connection.", "network_error");
  }
  return new ApiError(error.message || GENERIC, code, error.status);
}

/** Turns a database (PostgREST) error into an ApiError with a message a user can understand. */
export function fromDatabaseError(error: PostgrestError): ApiError {
  const code = error.code;

  switch (code) {
    case "42501": // insufficient_privilege (missing grant or blocked by row level security)
      return new ApiError("You don't have permission to do that.", code);
    case "23502": // not_null_violation
    case "23514": // check_violation
    case "22P02": // invalid_text_representation
    case "22007": // invalid_datetime_format
    case "22008": // datetime_field_overflow
      return new ApiError("Some of the meal details are not valid. Please check and try again.", code);
    case "PGRST116": // a single row was expected but none was found
      return new ApiError("That meal could not be found. It may have been deleted.", code);
    case "PGRST301": // JWT expired / invalid
      return new ApiError("Your session has expired. Please sign in again.", code);
  }

  if (/network|fetch/i.test(error.message)) {
    return new ApiError("Can't reach the server. Check your internet connection.", "network_error");
  }

  // Unknown database error: keep the details for the developer, show a generic message.
  if (typeof __DEV__ !== "undefined" && __DEV__) console.error(error);
  return new ApiError(GENERIC, code);
}