import { Image } from "expo-image";
import { StyleSheet, Text, View } from "react-native";

import { colors, displayFont } from "@/config/theme";

type BrandMarkProps = {
  /** Height and width of the logo image, in pixels. */
  size?: number;
  /** Show the "BiteTrack" name next to the logo. */
  showWordmark?: boolean;
  /** Put the name below the logo instead of beside it. */
  stacked?: boolean;
};

/** The BiteTrack logo, optionally with its name. */
export default function BrandMark({
  size = 28,
  showWordmark = true,
  stacked = false,
}: BrandMarkProps) {
  return (
    <View
      style={[styles.container, stacked && styles.stacked]}
      accessibilityRole="header"
      accessibilityLabel="BiteTrack"
    >
      <Image
        source={require("../../assets/images/splash-icon.png")}
        style={{ width: size, height: size }}
        contentFit="contain"
        accessibilityIgnoresInvertColors
      />

      {showWordmark && (
        <Text style={[styles.wordmark, { fontSize: size * (stacked ? 0.4 : 0.72) }]}>
          BiteTrack
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  stacked: {
    flexDirection: "column",
    gap: 10,
  },
  wordmark: {
    fontFamily: displayFont,
    fontWeight: "700",
    color: colors.sageDeep,
    letterSpacing: -0.2,
  },
});