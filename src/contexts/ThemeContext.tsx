import { useColorScheme } from "react-native";
import {
  createContext,
  useCallback,
  useMemo,
  useState,
  type PropsWithChildren,
} from "react";

import "@/config/installStorage";
import {
  getThemeTokens,
  type ThemePreference,
  type ThemeTokens,
} from "@/config/theme";

const STORAGE_KEY = "bitetrack:theme-preference:v1";
const PREFERENCES: ThemePreference[] = ["system", "light", "dark"];

export const ThemeContext = createContext<ThemeTokens | undefined>(undefined);

function readPreference(): ThemePreference {
  if (typeof localStorage === "undefined") return "system";
  const saved = localStorage.getItem(STORAGE_KEY);
  return PREFERENCES.includes(saved as ThemePreference)
    ? (saved as ThemePreference)
    : "system";
}

export function ThemeProvider({ children }: PropsWithChildren) {
  const systemScheme = useColorScheme();
  const [preference, setPreferenceState] =
    useState<ThemePreference>(readPreference);

  const setPreference = useCallback((nextPreference: ThemePreference) => {
    if (typeof localStorage !== "undefined") {
      localStorage.setItem(STORAGE_KEY, nextPreference);
    }
    setPreferenceState(nextPreference);
  }, []);

  const scheme =
    preference === "system"
      ? systemScheme === "dark"
        ? "dark"
        : "light"
      : preference;

  const theme = useMemo(
    () => getThemeTokens(scheme, preference, setPreference),
    [preference, scheme, setPreference],
  );

  return <ThemeContext.Provider value={theme}>{children}</ThemeContext.Provider>;
}
