import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";

import { radius, type ThemeTokens } from "@/config/theme";
import { useTheme } from "@/hooks";

type FormErrorProps = {
  /** The error text. When empty or undefined, nothing is rendered. */
  message?: string | null;
};

/** Banner for form-level errors, such as a failed sign-in request. */
export default function FormError({ message }: FormErrorProps) {
  const theme = useTheme();
  const styles = createStyles(theme);
  if (!message) return null;

  return (
    <View style={styles.banner} accessibilityRole="alert">
      <Ionicons name="alert-circle" size={20} color={theme.colors.danger} />
      <Text style={styles.text}>{message}</Text>
    </View>
  );
}

const createStyles = (theme: ThemeTokens) => StyleSheet.create({
  banner: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    padding: 14,
    borderRadius: radius.md,
    backgroundColor: theme.colors.dangerTint,
    borderWidth: 1,
    borderColor: theme.colors.danger,
  },
  text: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "600",
    color: theme.colors.danger,
  },
});