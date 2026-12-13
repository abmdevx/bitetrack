import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, View, ColorValue } from "react-native";

import { colors, radius } from "@/config/theme";

type IconName = keyof typeof Ionicons.glyphMap;

type TabBarIconProps = {
  name: IconName;
  focusedName: IconName;
  color: ColorValue;
  focused: boolean;
};

/** Icon for the bottom tab bar, with a soft pill behind the active tab. */
export default function TabBarIcon({
  name,
  focusedName,
  color,
  focused,
}: TabBarIconProps) {
  const iconColor = typeof color === "string" ? color : undefined;

  return (
    <View style={[styles.pill, focused && styles.pillActive]}>
      <Ionicons
        name={focused ? focusedName : name}
        size={22}
        color={iconColor}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    width: 56,
    height: 30,
    borderRadius: radius.pill,
    alignItems: "center",
    justifyContent: "center",
  },
  pillActive: {
    backgroundColor: colors.sageTint,
  },
});