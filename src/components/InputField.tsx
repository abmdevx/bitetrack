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
import { colors, radius } from "@/config/theme";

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
          placeholderTextColor="#A39F91"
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
          onFocus={(event) => {
            setFocused(true);
            onAuthInputFocus?.(event.nativeEvent.target);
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
  fieldDisabled: {
    opacity: 0.6,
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