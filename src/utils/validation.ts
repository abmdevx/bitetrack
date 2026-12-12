/**
 * Validation helpers for the auth forms.
 * Pure functions: no React, no Supabase. Each returns an error message,
 * or undefined when the value is fine (this matches InputField's `error` prop).
 */

export const PASSWORD_MIN_LENGTH = 8;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateEmail(email: string): string | undefined {
  if (!email.trim()) return "Enter your email address.";
  if (!EMAIL_PATTERN.test(email.trim())) return "Enter a valid email address.";
  return undefined;
}

export function validateName(name: string): string | undefined {
  if (!name.trim()) return "Enter your name.";
  return undefined;
}

/** Sign in: only check that something was typed. The server decides if it's correct. */
export function validateSignInPassword(password: string): string | undefined {
  if (!password) return "Enter your password.";
  return undefined;
}

/** Sign up: enforce the minimum length for a new password. */
export function validateNewPassword(password: string): string | undefined {
  if (!password) return "Create a password.";
  if (password.length < PASSWORD_MIN_LENGTH) {
    return `Use at least ${PASSWORD_MIN_LENGTH} characters.`;
  }
  return undefined;
}

export function validateConfirmPassword(
  password: string,
  confirmation: string,
): string | undefined {
  if (!confirmation) return "Confirm your password.";
  if (password !== confirmation) return "Passwords do not match.";
  return undefined;
}