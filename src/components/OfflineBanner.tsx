import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import type { ThemeTokens } from "@/config/theme";
import { useTheme } from "@/hooks/useTheme";

export const OFFLINE_BANNER_HEIGHT = 48;

type OfflineBannerProps = {
  message: string;
};

export default function OfflineBanner({ message }: OfflineBannerProps) {
  const insets = useSafeAreaInsets();
  const theme = useTheme();
  const styles = createStyles(theme);

  return (
    <View
      style={[styles.banner, { top: insets.top }]}
      accessibilityRole="alert"
    >
      <View style={styles.content}>
        <Ionicons
          name="cloud-offline-outline"
          size={19}
          color={theme.colors.orangeDark}
        />
        <Text style={styles.message}>{message}</Text>
      </View>
    </View>
  );
}

const createStyles = (theme: ThemeTokens) => StyleSheet.create({
  banner: {
    position: "absolute",
    left: 0,
    right: 0,
    height: OFFLINE_BANNER_HEIGHT,
    justifyContent: "center",
    paddingHorizontal: 20,
    backgroundColor: theme.colors.orangeTint,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: theme.colors.orange,
    zIndex: 10,
  },
  content: {
    width: "100%",
    maxWidth: 640,
    alignSelf: "center",
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  message: {
    flex: 1,
    color: theme.colors.ink,
    fontSize: 14,
    fontWeight: "600",
  },
});
