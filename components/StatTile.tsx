import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";

import { colors, displayFont, radius } from "@/constants/theme";

type StatTileProps = {
  icon: keyof typeof Ionicons.glyphMap;
  value: string | number;
  label: string;
  /** Use the orange accent for the icon (sparingly). */
  accent?: boolean;
};

export default function StatTile({ icon, value, label, accent }: StatTileProps) {
  return (
    <View style={styles.tile}>
      <View style={[styles.iconWrap, accent && { backgroundColor: colors.orangeTint }]}>
        <Ionicons name={icon} size={16} color={accent ? colors.orangeDark : colors.sageDark} />
      </View>
      <Text style={styles.value} numberOfLines={1} adjustsFontSizeToFit>
        {value}
      </Text>
      <Text style={styles.label} numberOfLines={1}>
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
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    gap: 2,
  },
  iconWrap: {
    width: 30,
    height: 30,
    borderRadius: 10,
    backgroundColor: colors.sageTint,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  value: {
    fontFamily: displayFont,
    fontSize: 26,
    lineHeight: 32,
    fontWeight: "700",
    color: colors.ink,
  },
  label: {
    fontSize: 12,
    color: colors.muted,
    fontWeight: "600",
  },
});
