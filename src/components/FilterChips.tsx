import { Pressable, ScrollView, StyleSheet, Text } from "react-native";

import { radius } from "@/config/theme";
import { useTheme } from "@/hooks";

type FilterChipsProps<T extends string> = {
  options: readonly T[];
  selected: T;
  onSelect: (option: T) => void;
};

export default function FilterChips<T extends string>({
  options,
  selected,
  onSelect,
}: FilterChipsProps<T>) {
  const { colors } = useTheme();
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}
    >
      {options.map((option) => {
        const active = option === selected;
        return (
          <Pressable
            key={option}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            onPress={() => onSelect(option)}
            style={[
              styles.chip,
              {
                backgroundColor: active ? colors.sageDark : colors.surface,
                borderColor: active ? colors.sageDark : colors.line,
              },
            ]}
          >
            <Text style={[styles.text, { color: active ? colors.cream : colors.inkSoft }]}>
              {option}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: {
    gap: 8,
    paddingVertical: 2,
  },
  chip: {
    paddingVertical: 9,
    paddingHorizontal: 16,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  text: {
    fontSize: 14,
    fontWeight: "600",
  },
});
