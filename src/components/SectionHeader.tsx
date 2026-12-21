import { Pressable, StyleSheet, Text, View } from "react-native";

import type { ThemeTokens } from "@/config/theme";
import { useTheme } from "@/hooks";

type SectionHeaderProps = {
  title: string;
  caption?: string;
  actionLabel?: string;
  onActionPress?: () => void;
};

export default function SectionHeader({
  title,
  caption,
  actionLabel,
  onActionPress,
}: SectionHeaderProps) {
  const theme = useTheme();
  const styles = createStyles(theme);
  return (
    <View style={styles.row}>
      <View style={styles.titleWrap}>
        <Text style={styles.title}>{title}</Text>
        {!!caption && <Text style={styles.caption}>{caption}</Text>}
      </View>

      {actionLabel && onActionPress && (
        <Pressable accessibilityRole="button" onPress={onActionPress} hitSlop={8}>
          <Text style={styles.action}>{actionLabel}</Text>
        </Pressable>
      )}
    </View>
  );
}

const createStyles = (theme: ThemeTokens) => StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  titleWrap: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 8,
  },
  title: {
    ...theme.type.title,
  },
  caption: {
    fontSize: 13,
    color: theme.colors.muted,
  },
  action: {
    fontSize: 14,
    fontWeight: "700",
    color: theme.colors.sageDark,
  },
});
