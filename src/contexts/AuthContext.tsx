
import type { Session, User } from "@supabase/supabase-js";
import { createContext, useEffect, useState, type ReactNode } from "react";

import * as authService from "@/services/authService";

export interface AuthContextType {
  session: Session | null;
  /** The signed-in user, or null when signed out. */
  user: User | null;
  /** True until the saved session has been checked when the app starts. */
  isLoading: boolean;
  isAuthenticated: boolean;

  signIn: typeof authService.signIn;
  signUp: typeof authService.signUp;
  signOut: typeof authService.signOut;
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
        signOut: authService.signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
