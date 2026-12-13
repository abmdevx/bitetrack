import type { User } from "@supabase/supabase-js";

/** The name to show for a user: their saved display name, or the start of their email. */
export function getDisplayName(user: User | null | undefined): string {
  const saved = user?.user_metadata?.display_name;
  if (typeof saved === "string" && saved.trim()) return saved.trim();
  return user?.email?.split("@")[0] || "there";
}