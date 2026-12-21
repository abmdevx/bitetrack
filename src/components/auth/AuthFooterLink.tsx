import { Pressable, StyleSheet, Text, View } from "react-native";

import type { ThemeTokens } from "@/config/theme";
import { useTheme } from "@/hooks";

type AuthFooterLinkProps = {
  /** Plain text before the link, e.g. "No account yet?" */
  text: string;
  /** The tappable part, e.g. "Sign up" */
  linkLabel: string;
  onPress: () => void;
  /** Disable the link while a request is running. */
  disabled?: boolean;
};

/** "No account yet? Sign up" style row at the bottom of the auth screens. */
export default function AuthFooterLink({
  text,
  linkLabel,
  onPress,
  disabled,
}: AuthFooterLinkProps) {
  const theme = useTheme();
  const styles = createStyles(theme);
  return (
    <View style={styles.row}>
      <Text style={styles.text}>{text}</Text>
      <Pressable
        accessibilityRole="link"
        accessibilityLabel={linkLabel}
        onPress={onPress}
        disabled={disabled}
        hitSlop={10}
      >
        <Text style={[styles.link, disabled && styles.linkDisabled]}>{linkLabel}</Text>
      </Pressable>
    </View>
  );
}

const createStyles = (theme: ThemeTokens) => StyleSheet.create({
  row: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 6,
  },
  text: {
    fontSize: 15,
    color: theme.colors.muted,
  },
  link: {
    fontSize: 15,
    fontWeight: "700",
    color: theme.colors.sageDark,
  },
  linkDisabled: {
    opacity: 0.5,
  },
});