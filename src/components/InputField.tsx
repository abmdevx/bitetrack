import { Ionicons } from "@expo/vector-icons";
import { useContext, useState, type ComponentRef, type Ref } from "react";
import {
  KeyboardTypeOptions,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
} from "react-native";

import { AuthInputFocusContext } from "@/components/auth/AuthLayout";
import { radius, type ThemeTokens } from "@/config/theme";
import { useTheme } from "@/hooks";

type InputFieldProps = Pick<
  TextInputProps,
  | "autoCapitalize"
  | "autoCorrect"
  | "autoComplete"
  | "textContentType"
  | "returnKeyType"
  | "onSubmitEditing"
  | "editable"
> & {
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
  /** Password field: hides the text and adds a show/hide eye button. */
  secureTextEntry?: boolean;
  /** Lets a screen focus this input, e.g. from the previous field's Enter key. */
  inputRef?: Ref<ComponentRef<typeof TextInput>>;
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
  secureTextEntry,
  inputRef,
  editable = true,
  autoCapitalize,
  autoCorrect,
  autoComplete,
  textContentType,
  returnKeyType,
  onSubmitEditing,
}: InputFieldProps) {
  const theme = useTheme();
  const { colors } = theme;
  const styles = createStyles(theme);
  const [focused, setFocused] = useState(false);
  const [passwordHidden, setPasswordHidden] = useState(true);
  const onAuthInputFocus = useContext(AuthInputFocusContext);

  return (
    <View style={styles.wrapper}>
      {label && <Text style={styles.label}>{label}</Text>}

      <View
        style={[
          styles.field,
          multiline && styles.fieldMultiline,
          focused && styles.fieldFocused,
          !!error && styles.fieldError,
          !editable && styles.fieldDisabled,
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
          ref={inputRef}
          placeholder={placeholder}
          placeholderTextColor={colors.muted}
          value={value}
          onChangeText={onChangeText}
          keyboardType={keyboardType}
          maxLength={maxLength}
          multiline={multiline}
          autoFocus={autoFocus}
          editable={editable}
          secureTextEntry={secureTextEntry && passwordHidden}
          autoCapitalize={autoCapitalize}
          autoCorrect={autoCorrect}
          autoComplete={autoComplete}
          textContentType={textContentType}
          returnKeyType={returnKeyType}
          onSubmitEditing={onSubmitEditing}
          onFocus={() => {
            setFocused(true);
            onAuthInputFocus?.();
          }}
          onBlur={() => setFocused(false)}
          style={[styles.input, multiline && styles.inputMultiline]}
          textAlignVertical={multiline ? "top" : "center"}
        />

        {secureTextEntry && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={passwordHidden ? "Show password" : "Hide password"}
            onPress={() => setPasswordHidden((hidden) => !hidden)}
            hitSlop={10}
          >
            <Ionicons
              name={passwordHidden ? "eye-outline" : "eye-off-outline"}
              size={20}
              color={colors.muted}
            />
          </Pressable>
        )}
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

const createStyles = (theme: ThemeTokens) => StyleSheet.create({
  wrapper: {
    gap: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: "700",
    color: theme.colors.ink,
  },
  field: {
    height: 54,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 16,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: theme.colors.line,
    backgroundColor: theme.colors.surface,
  },
  fieldMultiline: {
    height: undefined,
    minHeight: 110,
    alignItems: "flex-start",
    paddingVertical: 14,
  },
  fieldFocused: {
    borderColor: theme.colors.sage,
    backgroundColor: theme.colors.surface,
  },
  fieldError: {
    borderColor: theme.colors.danger,
  },
  fieldDisabled: {
    opacity: 0.6,
  },
  iconTop: {
    marginTop: 2,
  },
  input: {
    flex: 1,
    height: "100%",
    color: theme.colors.ink,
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
    color: theme.colors.danger,
    fontWeight: "500",
  },
  counter: {
    fontSize: 12,
    color: theme.colors.muted,
  },
});