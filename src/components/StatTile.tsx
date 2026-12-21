import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";

import { displayFont, radius } from "@/config/theme";
import { useTheme } from "@/hooks";

type StatTileProps = {
  icon: keyof typeof Ionicons.glyphMap;
  value: string | number;
  label: string;
  /** Use the orange accent for the icon (sparingly). */
  accent?: boolean;
};

export default function StatTile({ icon, value, label, accent }: StatTileProps) {
  const { colors } = useTheme();
  return (
    <View
      style={[
        styles.tile,
        { backgroundColor: colors.surface, borderColor: colors.line },
      ]}
    >
      <View
        style={[
          styles.iconWrap,
          { backgroundColor: accent ? colors.orangeTint : colors.sageTint },
        ]}
      >
        <Ionicons name={icon} size={16} color={accent ? colors.orangeDark : colors.sageDark} />
      </View>
      <Text
        style={[styles.value, { color: colors.ink }]}
        numberOfLines={1}
        adjustsFontSizeToFit
      >
        {value}
      </Text>
      <Text style={[styles.label, { color: colors.muted }]} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  tile: {
    flex: 1,
    padding: 14,
    borderRadius: radius.lg,
    borderWidth: 1,
    gap: 2,
  },
  iconWrap: {
    width: 30,
    height: 30,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  value: {
    fontFamily: displayFont,
    fontSize: 26,
    lineHeight: 32,
    fontWeight: "700",
  },
  label: {
    fontSize: 12,
    fontWeight: "600",
  },
});
