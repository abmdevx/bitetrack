import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import BottomSheet from "@/components/common/BottomSheet";
import { radius, type ThemeTokens } from "@/config/theme";
import { useTheme } from "@/hooks";

type ImagePickerFieldProps = {
  value?: string;
  onChange: (uri: string | undefined) => void;
};

/** iOS can't present the system picker while our sheet is still animating out. */
const SHEET_CLOSE_DELAY_MS = 380;

export default function ImagePickerField({ value, onChange }: ImagePickerFieldProps) {
  const theme = useTheme();
  const { colors } = theme;
  const styles = createStyles(theme);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const closeThen = (action: () => Promise<void>) => {
    setSheetOpen(false);
    setMessage(null);
    setTimeout(action, SHEET_CLOSE_DELAY_MS);
  };

  const chooseFromLibrary = () =>
    closeThen(async () => {
      try {
        const result = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ["images"],
          allowsEditing: true,
          aspect: [4, 3],
          quality: 0.8,
        });
        if (!result.canceled) onChange(result.assets[0].uri);
      } catch {
        setMessage("Couldn't open your photo library. Please try again.");
      }
    });

  const takePhoto = () =>
    closeThen(async () => {
      try {
        const permission = await ImagePicker.requestCameraPermissionsAsync();
        if (!permission.granted) {
          setMessage("Camera access is turned off. Allow it in your device settings to take photos.");
          return;
        }
        const result = await ImagePicker.launchCameraAsync({
          allowsEditing: true,
          aspect: [4, 3],
          quality: 0.8,
        });
        if (!result.canceled) onChange(result.assets[0].uri);
      } catch {
        setMessage("Couldn't open the camera on this device. Try choosing a photo instead.");
      }
    });

  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>Photo</Text>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={value ? "Change food photo" : "Add food photo"}
        onPress={() => setSheetOpen(true)}
        style={({ pressed }) => [styles.tile, !value && styles.tileEmpty, pressed && { opacity: 0.9 }]}
      >
        {value ? (
          <>
            <Image source={{ uri: value }} style={StyleSheet.absoluteFill} contentFit="cover" transition={200} />
            <View style={styles.changePill}>
              <Ionicons name="camera-outline" size={16} color={colors.cream} />
              <Text style={styles.changeText}>Change</Text>
            </View>
          </>
        ) : (
          <View style={styles.placeholder}>
            <View style={styles.cameraCircle}>
              <Ionicons name="camera-outline" size={26} color={colors.sageDark} />
            </View>
            <Text style={styles.placeholderTitle}>Add a food photo</Text>
            <Text style={styles.placeholderHint}>Take a picture or choose one from your library</Text>
          </View>
        )}
      </Pressable>

      {!!message && <Text style={styles.message}>{message}</Text>}

      <BottomSheet visible={sheetOpen} onClose={() => setSheetOpen(false)} title="Meal photo">
        <View style={styles.options}>
          <SheetOption icon="camera-outline" label="Take a photo" onPress={takePhoto} />
          <SheetOption icon="images-outline" label="Choose from library" onPress={chooseFromLibrary} />
          {value && (
            <SheetOption
              icon="trash-outline"
              label="Remove photo"
              danger
              onPress={() => {
                onChange(undefined);
                setSheetOpen(false);
              }}
            />
          )}
        </View>
      </BottomSheet>
    </View>
  );
}

function SheetOption({
  icon,
  label,
  onPress,
  danger,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress: () => void;
  danger?: boolean;
}) {
  const theme = useTheme();
  const { colors } = theme;
  const styles = createStyles(theme);
  const color = danger ? colors.danger : colors.sageDeep;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.option,
        pressed && { backgroundColor: colors.creamDeep },
      ]}
    >
      <View style={[styles.optionIcon, { backgroundColor: danger ? colors.dangerTint : colors.sageTint }]}>
        <Ionicons name={icon} size={20} color={color} />
      </View>
      <Text style={[styles.optionLabel, { color }]}>{label}</Text>
    </Pressable>
  );
}

const createStyles = (theme: ThemeTokens) => StyleSheet.create({
  wrapper: {
    gap: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: "700",
    color: theme.colors.ink,
  },
  tile: {
    width: "100%",
    aspectRatio: 1.7,
    borderRadius: radius.lg,
    overflow: "hidden",
    backgroundColor: theme.colors.sageWash,
  },
  tileEmpty: {
    borderWidth: 1.5,
    borderStyle: "dashed",
    borderColor: theme.colors.sage,
  },
  placeholder: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    padding: 16,
  },
  cameraCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: theme.colors.sageTint,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 6,
  },
  placeholderTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: theme.colors.sageDeep,
  },
  placeholderHint: {
    fontSize: 13,
    color: theme.colors.muted,
    textAlign: "center",
  },
  changePill: {
    position: "absolute",
    right: 12,
    bottom: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: radius.pill,
    backgroundColor: "rgba(38, 48, 42, 0.72)",
  },
  changeText: {
    color: theme.colors.cream,
    fontSize: 13,
    fontWeight: "700",
  },
  message: {
    fontSize: 13,
    color: theme.colors.danger,
  },
  options: {
    gap: 8,
  },
  option: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 12,
    borderRadius: radius.md,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.line,
  },
  optionIcon: {
    width: 40,
    height: 40,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  optionLabel: {
    fontSize: 16,
    fontWeight: "600",
  },
});
