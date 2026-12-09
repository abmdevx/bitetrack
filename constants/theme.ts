import { Platform, TextStyle, ViewStyle } from "react-native";

/**
 * Design tokens for the whole app.
 * Warm cream surfaces, sage green as the primary colour and a
 * restrained orange used only as a small accent.
 */
export const colors = {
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

export const type = {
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

export const shadow = {
  card: {
    boxShadow: "0px 6px 18px rgba(52, 73, 58, 0.08)",
  } satisfies ViewStyle,
  raised: {
    boxShadow: "0px 10px 28px rgba(52, 73, 58, 0.16)",
  } satisfies ViewStyle,
};
