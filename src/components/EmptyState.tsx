import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { StyleSheet, Text, View } from "react-native";

import PrimaryButton from "@/components/PrimaryButton";
import type { ThemeTokens } from "@/config/theme";
import { useTheme } from "@/hooks";

type EmptyStateProps = {
  icon?: keyof typeof Ionicons.glyphMap;
  showBrandMark?: boolean;
  title: string;
  message: string;
  actionLabel?: string;
  onActionPress?: () => void;
  actionIcon?: keyof typeof Ionicons.glyphMap;
};

/** An empty plate: concentric rings around an icon, then what to do next. */
export default function EmptyState({
  icon = "restaurant-outline",
  showBrandMark = false,
  title,
  message,
  actionLabel,
  onActionPress,
  actionIcon,
}: EmptyStateProps) {
  const theme = useTheme();
  const { colors } = theme;
  const styles = createStyles(theme);
  return (
    <View style={styles.container}>
      {showBrandMark ? (
        <Image
          source={require("../../assets/images/logo/bitetrack-mark.svg")}
          style={styles.brandMark}
          contentFit="contain"
          accessibilityLabel="BiteTrack logo"
        />
      ) : (
        <View style={styles.outerRing}>
          <View style={styles.innerRing}>
            <Ionicons name={icon} size={34} color={colors.sageDark} />
          </View>
          <View style={styles.dot} />
        </View>
      )}

      <Text style={styles.title}>{title}</Text>
      <Text style={styles.message}>{message}</Text>

      {actionLabel && onActionPress && (
        <PrimaryButton
          title={actionLabel}
          onPress={onActionPress}
          icon={actionIcon}
          style={styles.button}
        />
      )}
    </View>
  );
}

const createStyles = (theme: ThemeTokens) => StyleSheet.create({
  container: {
    alignItems: "center",
    paddingHorizontal: 32,
    paddingVertical: 40,
  },
  brandMark: {
    width: 132,
    height: 132,
    marginBottom: 24,
  },
  outerRing: {
    width: 132,
    height: 132,
    borderRadius: 66,
    backgroundColor: theme.colors.sageWash,
    borderWidth: 1.5,
    borderColor: theme.colors.line,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 24,
  },
  innerRing: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: theme.colors.sageTint,
    alignItems: "center",
    justifyContent: "center",
  },
  dot: {
    position: "absolute",
    top: 14,
    right: 18,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: theme.colors.orange,
  },
  title: {
    ...theme.type.title,
    textAlign: "center",
  },
  message: {
    ...theme.type.body,
    textAlign: "center",
    marginTop: 8,
    maxWidth: 300,
  },
  button: {
    marginTop: 24,
    alignSelf: "stretch",
  },
});
