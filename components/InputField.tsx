import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import {
  KeyboardTypeOptions,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { colors, radius } from "@/constants/theme";

type InputFieldProps = {
  placeholder: string;
  value: string;
  onChangeText: (text: string) => void;
  keyboardType?: KeyboardTypeOptions;
  maxLength?: number;
  label?: string;
  error?: string;
  multiline?: boolean;
  icon?: keyof typeof Ionicons.glyphMap;
  /** Show a "12/100" counter (needs maxLength). */
  showCounter?: boolean;
  autoFocus?: boolean;
};

export default function InputField({
  placeholder,
  value,
  onChangeText,
  keyboardType = "default",
  maxLength,
  label,
  error,
  multiline,
  icon,
  showCounter,
  autoFocus,
}: InputFieldProps) {
  const [focused, setFocused] = useState(false);

  return (
    <View style={styles.wrapper}>
      {label && <Text style={styles.label}>{label}</Text>}

      <View
        style={[
          styles.field,
          multiline && styles.fieldMultiline,
          focused && styles.fieldFocused,
          !!error && styles.fieldError,
        ]}
      >
        {icon && (
          <Ionicons
            name={icon}
            size={20}
            color={focused ? colors.sageDark : colors.muted}
            style={multiline && styles.iconTop}
          />
        )}

        <TextInput
          placeholder={placeholder}
          placeholderTextColor="#A39F91"
          value={value}
          onChangeText={onChangeText}
          keyboardType={keyboardType}
          maxLength={maxLength}
          multiline={multiline}
          autoFocus={autoFocus}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={[styles.input, multiline && styles.inputMultiline]}
          textAlignVertical={multiline ? "top" : "center"}
        />
      </View>

      <View style={styles.footer}>
        {error ? <Text style={styles.error}>{error}</Text> : <View />}
        {showCounter && maxLength ? (
          <Text style={styles.counter}>
            {value.length}/{maxLength}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.ink,
  },
  field: {
    height: 54,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 16,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.line,
    backgroundColor: colors.surface,
  },
  fieldMultiline: {
    height: undefined,
    minHeight: 110,
    alignItems: "flex-start",
    paddingVertical: 14,
  },
  fieldFocused: {
    borderColor: colors.sage,
    backgroundColor: colors.white,
  },
  fieldError: {
    borderColor: colors.danger,
  },
  iconTop: {
    marginTop: 2,
  },
  input: {
    flex: 1,
    height: "100%",
    color: colors.ink,
    fontSize: 16,
    // Removes the default web focus outline; the wrapper shows focus instead.
    outlineWidth: 0,
  },
  inputMultiline: {
    minHeight: 80,
    height: undefined,
    paddingTop: 0,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    minHeight: 16,
  },
  error: {
    fontSize: 13,
    color: colors.danger,
    fontWeight: "500",
  },
  counter: {
    fontSize: 12,
    color: colors.muted,
  },
});
