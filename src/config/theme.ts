import { Platform, type TextStyle, type ViewStyle } from "react-native";

/**
 * Design tokens for the whole app.
 * The light palette preserves the original cream-and-sage look.
 */
export const lightColors = {
  cream: "#F6F0E4",
  creamDeep: "#EDE4D1",
  surface: "#FFFCF6",
  line: "#E7DECB",

  ink: "#26302A",
  inkSoft: "#4A554D",
  muted: "#6B7366",

  sage: "#7F9C80",
  sageDark: "#4D6A52",
  sageDeep: "#34493A",
  sageTint: "#E3EBDC",
  sageWash: "#EEF2E7",

  orange: "#E48A4B",
  orangeDark: "#B8672C",
  orangeTint: "#FBE6D3",

  danger: "#B4483B",
  dangerTint: "#F6DEDA",

  white: "#FFFFFF",
  overlay: "rgba(38, 48, 42, 0.45)",
} as const;

export const darkColors = {
  cream: "#151A17",
  creamDeep: "#202823",
  surface: "#252D28",
  line: "#3A453D",

  ink: "#F2F1E9",
  inkSoft: "#D0D5CC",
  muted: "#A2ACA2",

  sage: "#A0BCA0",
  sageDark: "#89A88C",
  sageDeep: "#CADBC9",
  sageTint: "#2D3B30",
  sageWash: "#242F27",

  orange: "#F0A46D",
  orangeDark: "#F2B282",
  orangeTint: "#4A3529",

  danger: "#F28F85",
  dangerTint: "#482C2A",

  white: "#FFFFFF",
  overlay: "rgba(0, 0, 0, 0.58)",
} as const;

export type ThemeColors = {
  [Color in keyof typeof lightColors]: string;
};

export type ThemePreference = "system" | "light" | "dark";
export type ColorScheme = "light" | "dark";
export type ThemeTypography = {
  display: TextStyle;
  title: TextStyle;
  body: TextStyle;
  label: TextStyle;
};
export type ThemeShadows = {
  card: ViewStyle;
  raised: ViewStyle;
};
export type ThemeTokens = {
  colors: ThemeColors;
  type: ThemeTypography;
  shadow: ThemeShadows;
  preference: ThemePreference;
  scheme: ColorScheme;
  setPreference: (preference: ThemePreference) => void;
};

export const colors = lightColors;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 28,
} as const;

export const radius = {
  sm: 10,
  md: 16,
  lg: 22,
  xl: 30,
  pill: 999,
} as const;

/** Serif used for headlines and big numbers (system fonts, no extra dependency). */
export const displayFont = Platform.select({
  ios: "Georgia",
  android: "serif",
  default: "Georgia, 'Times New Roman', serif",
}) as string;

const lightType = {
  display: {
    fontFamily: displayFont,
    fontSize: 32,
    lineHeight: 38,
    fontWeight: "700",
    color: colors.ink,
    letterSpacing: -0.3,
  } satisfies TextStyle,
  title: {
    fontFamily: displayFont,
    fontSize: 22,
    lineHeight: 28,
    fontWeight: "700",
    color: colors.ink,
  } satisfies TextStyle,
  body: {
    fontSize: 15,
    lineHeight: 22,
    color: colors.inkSoft,
  } satisfies TextStyle,
  label: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.muted,
  } satisfies TextStyle,
};

const darkType = {
  ...lightType,
  display: { ...lightType.display, color: darkColors.ink },
  title: { ...lightType.title, color: darkColors.ink },
  body: { ...lightType.body, color: darkColors.inkSoft },
  label: { ...lightType.label, color: darkColors.muted },
} as const;

const lightShadow = {
  card: {
    boxShadow: "0px 6px 18px rgba(52, 73, 58, 0.08)",
  } satisfies ViewStyle,
  raised: {
    boxShadow: "0px 10px 28px rgba(52, 73, 58, 0.16)",
  } satisfies ViewStyle,
};

const darkShadow = {
  card: {
    boxShadow: "0px 6px 18px rgba(0, 0, 0, 0.24)",
  } satisfies ViewStyle,
  raised: {
    boxShadow: "0px 10px 28px rgba(0, 0, 0, 0.36)",
  } satisfies ViewStyle,
};

export const type = lightType;
export const shadow = lightShadow;

export function getThemeTokens(
  scheme: ColorScheme,
  preference: ThemePreference,
  setPreference: (preference: ThemePreference) => void,
): ThemeTokens {
  const isDark = scheme === "dark";
  return {
    colors: isDark ? darkColors : lightColors,
    type: isDark ? darkType : lightType,
    shadow: isDark ? darkShadow : lightShadow,
    preference,
    scheme,
    setPreference,
  };
}
