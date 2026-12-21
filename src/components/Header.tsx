import { Ionicons } from "@expo/vector-icons";
import { ReactNode } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import type { ThemeTokens } from "@/config/theme";
import { useTheme } from "@/hooks";

type HeaderProps = {
  title: string;
  subtitle?: string;
  icon?: keyof typeof Ionicons.glyphMap;
  showBackButton?: boolean;
  onBackPress?: () => void;
  /** Optional element on the right (e.g. an action button). */
  right?: ReactNode;
  /** Use a close icon instead of the back arrow (for modals). */
  closeIcon?: boolean;
};

export default function Header({
  title,
  subtitle,
  icon,
  showBackButton,
  onBackPress,
  right,
  closeIcon,
}: HeaderProps) {
  const theme = useTheme();
  const { colors } = theme;
  const styles = createStyles(theme);
  return (
    <View style={styles.container}>
      <View style={styles.topRow}>
        {showBackButton && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={closeIcon ? "Close" : "Go back"}
            onPress={onBackPress}
            hitSlop={8}
            style={({ pressed }) => [styles.iconButton, pressed && { opacity: 0.7 }]}
          >
            <Ionicons
              name={closeIcon ? "close" : "arrow-back"}
              size={22}
              color={colors.sageDeep}
            />
          </Pressable>
        )}

        <View style={styles.titleWrap}>
          {icon && (
            <View style={styles.iconTile}>
              <Ionicons name={icon} size={18} color={colors.sageDark} />
            </View>
          )}
          <Text style={styles.title} numberOfLines={1}>
            {title}
          </Text>
        </View>

        {right}
      </View>

      {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
    </View>
  );
}

const createStyles = (theme: ThemeTokens) => StyleSheet.create({
  container: {
    marginBottom: 20,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  titleWrap: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  iconTile: {
    width: 34,
    height: 34,
    borderRadius: 12,
    backgroundColor: theme.colors.sageTint,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    ...theme.type.display,
    flexShrink: 1,
  },
  subtitle: {
    ...theme.type.body,
    marginTop: 6,
    color: theme.colors.muted,
  },
  iconButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.line,
    alignItems: "center",
    justifyContent: "center",
  },
});
