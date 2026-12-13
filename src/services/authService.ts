import type { Session } from "@supabase/supabase-js";

import { supabase } from "@/config/supabase";
import { fromAuthError } from "@/services/supabaseErrors";
import { ApiError } from "@/utils/ApiError";
import { asyncHandler } from "@/utils/asyncHandler";

/**
 * Every function here returns an ApiResponse and never throws:
 *   const res = await signIn({ email, password });
 *   if (!res.success) setFormError(res.message);
 * Inside, we simply `throw` on a problem and asyncHandler handles the rest.
 */

export const signUp = asyncHandler(
  async (input: { name: string; email: string; password: string }) => {
    const { data, error } = await supabase.auth.signUp({
      email: input.email.trim(),
      password: input.password,
      // Saved on the user; the database trigger copies it into profiles.display_name.
      options: { data: { display_name: input.name.trim() } },
    });
    if (error) throw fromAuthError(error);

    // With "Confirm email" on, an already-registered address returns a user with no identities.
    if (data.user && data.user.identities?.length === 0) {
      throw new ApiError("An account with this email already exists.", "email_exists");
    }

    // No session means the user must click the email link before signing in.
    return { needsEmailConfirmation: !data.session };
  },
);

export const signIn = asyncHandler(async (input: { email: string; password: string }) => {
  const { error } = await supabase.auth.signInWithPassword({
    email: input.email.trim(),
    password: input.password,
  });
  if (error) throw fromAuthError(error);
});

export const signOut = asyncHandler(async () => {
  const { error } = await supabase.auth.signOut();
  if (error) throw fromAuthError(error);
});

/** The saved session, if the user is already signed in (used when the app starts). */
export const getCurrentSession = asyncHandler(async (): Promise<Session | null> => {
  const { data, error } = await supabase.auth.getSession();
  if (error) throw fromAuthError(error);
  return data.session;
});

/** Saves the user's display name on their account. */
export const updateDisplayName = asyncHandler(async (name: string) => {
  const { error } = await supabase.auth.updateUser({ data: { display_name: name.trim() } });
  if (error) throw fromAuthError(error);
});

/**
 * Calls `callback` whenever the user signs in, signs out or the session refreshes.
 * Returns a function that stops listening.
 */
export function onAuthChange(callback: (session: Session | null) => void): () => void {
  const { data } = supabase.auth.onAuthStateChange((_event, session) => callback(session));
  return () => data.subscription.unsubscribe();
}