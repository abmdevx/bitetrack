import type { AuthError } from "@supabase/supabase-js";

import { ApiError } from "@/utils/ApiError";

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
  return new ApiError(error.message || "Something went wrong. Please try again.", code, error.status);
}