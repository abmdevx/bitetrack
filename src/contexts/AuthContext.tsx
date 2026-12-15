import type { Session, User } from "@supabase/supabase-js";
import { createContext, useEffect, useState, type ReactNode } from "react";

import * as authService from "@/services/authService";
import { cancelAllMealReminders } from "@/services/mealReminderService";
import { ApiResponse, fail } from "@/utils/ApiResponse";

async function signOut(): Promise<ApiResponse<void>> {
  try {
    await cancelAllMealReminders();
  } catch (error) {
    console.error("Could not cancel meal reminders before sign-out.", error);
    return fail("Could not cancel pending meal reminders. Please try signing out again.");
  }

  return authService.signOut();
}

export interface AuthContextType {
  session: Session | null;
  /** The signed-in user, or null when signed out. */
  user: User | null;
  /** True until the saved session has been checked when the app starts. */
  isLoading: boolean;
  isAuthenticated: boolean;

  signIn: typeof authService.signIn;
  signUp: typeof authService.signUp;
  signOut: typeof signOut;
}

export const AuthContext = createContext<AuthContextType | undefined>(
  undefined
);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;

    // 1. On launch, look for a session saved on the device.
    authService.getCurrentSession().then((res) => {
      if (!active) return;
      setSession(res.success ? res.data : null);
      setIsLoading(false);
    });

    // 2. Stay in sync with authentication changes.
    const unsubscribe = authService.onAuthChange((nextSession) => {
      if (!active) return;
      setSession(nextSession);
      setIsLoading(false);
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  return (
    <AuthContext.Provider
      value={{
        session,
        user: session?.user ?? null,
        isLoading,
        isAuthenticated: !!session,
        signIn: authService.signIn,
        signUp: authService.signUp,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};