import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, TextInput, View } from "react-native";

import { radius, type ThemeTokens } from "@/config/theme";
import { useTheme } from "@/hooks";

type SearchBarProps = {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
};

export default function SearchBar({
  value,
  onChangeText,
  placeholder = "Search meals",
}: SearchBarProps) {
  const theme = useTheme();
  const { colors } = theme;
  const styles = createStyles(theme);
  return (
    <View style={styles.container}>
      <Ionicons name="search-outline" size={20} color={colors.muted} />

      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.muted}
        returnKeyType="search"
        autoCorrect={false}
        style={styles.input}
        accessibilityLabel={placeholder}
      />

      {value.length > 0 && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Clear search"
          onPress={() => onChangeText("")}
          hitSlop={10}
        >
          <Ionicons name="close-circle" size={20} color={colors.muted} />
        </Pressable>
      )}
    </View>
  );
}

const createStyles = (theme: ThemeTokens) => StyleSheet.create({
  container: {
    height: 50,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 14,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: theme.colors.line,
    backgroundColor: theme.colors.surface,
  },
  input: {
    flex: 1,
    height: "100%",
    fontSize: 16,
    color: theme.colors.ink,
    outlineWidth: 0,
  },
});
