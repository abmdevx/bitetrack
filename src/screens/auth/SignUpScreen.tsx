import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useRef, useState, type ComponentRef } from "react";
import { StyleSheet, Text, TextInput, View } from "react-native";

import {
  AuthFooterLink,
  AuthLayout,
  FormError,
  InputField,
  PrimaryButton,
} from "@/components";
import { radius, type ThemeTokens } from "@/config/theme";
import { useAuth, useTheme } from "@/hooks";
import {
  PASSWORD_MIN_LENGTH,
  validateConfirmPassword,
  validateEmail,
  validateName,
  validateNewPassword,
} from "@/utils/validation";

type FieldErrors = {
  name?: string;
  email?: string;
  password?: string;
  confirm?: string;
};

export default function SignUpScreen() {
  const theme = useTheme();
  const { colors } = theme;
  const styles = createStyles(theme);
  const router = useRouter();
  const emailRef = useRef<ComponentRef<typeof TextInput>>(null);
  const passwordRef = useRef<ComponentRef<typeof TextInput>>(null);
  const confirmRef = useRef<ComponentRef<typeof TextInput>>(null);
  const { signUp } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  /** True when Supabase wants the email confirmed before the user can sign in. */
  const [needsConfirmation, setNeedsConfirmation] = useState(false);

  /** Clears one field's error as the user types in it. */
  const clearError = (field: keyof FieldErrors) => {
    if (errors[field]) {
      setErrors((e) => ({ ...e, [field]: undefined }));
    }
  };

  const handleSignUp = async () => {
    if (loading) return;

    const nextErrors: FieldErrors = {
      name: validateName(name),
      email: validateEmail(email),
      password: validateNewPassword(password),
      confirm: validateConfirmPassword(password, confirm),
    };

    setErrors(nextErrors);
    setFormError(null);

    if (Object.values(nextErrors).some(Boolean)) return;

    setLoading(true);

    try {
      const response = await signUp({
        name: name.trim(),
        email: email.trim(),
        password,
      });

      if (!response.success) {
        setFormError(response.message);
        return;
      }

      // "Confirm email" ON in Supabase: no session yet, so show the inbox card.
      // "Confirm email" OFF: the user is already signed in and the route guard
      // moves them to Home automatically, so nothing else to do here.
      if (response.data.needsEmailConfirmation) {
        setNeedsConfirmation(true);
      }
    } finally {
      setLoading(false);
    }
  };

  // Shown after sign-up when the email must be confirmed first.
  if (needsConfirmation) {
    return (
      <AuthLayout
        title="Check your inbox"
        subtitle={`We sent a confirmation link to ${email.trim()}.`}
      >
        <View style={styles.successCard}>
          <View style={styles.successIcon}>
            <Ionicons name="mail-open-outline" size={32} color={colors.sageDark} />
          </View>
          <Text style={styles.successText}>
            Open the email and tap the link to activate your account, then come back
            here to sign in.
          </Text>
        </View>

        <PrimaryButton
          title="Back to sign in"
          onPress={() => router.replace("/sign-in")}
        />
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Start tracking your meals in minutes."
    >
      <InputField
        label="Name"
        placeholder="Your name"
        icon="person-outline"
        value={name}
        onChangeText={(text) => {
          setName(text);
          clearError("name");
        }}
        error={errors.name}
        maxLength={24}
        autoCapitalize="words"
        autoComplete="name"
        textContentType="name"
        returnKeyType="next"
        onSubmitEditing={() => emailRef.current?.focus()}
        editable={!loading}
      />

      <InputField
        inputRef={emailRef}
        label="Email"
        placeholder="you@example.com"
        icon="mail-outline"
        value={email}
        onChangeText={(text) => {
          setEmail(text);
          clearError("email");
        }}
        error={errors.email}
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="email"
        textContentType="emailAddress"
        returnKeyType="next"
        onSubmitEditing={() => passwordRef.current?.focus()}
        editable={!loading}
      />

      <InputField
        inputRef={passwordRef}
        label="Password"
        placeholder={`At least ${PASSWORD_MIN_LENGTH} characters`}
        icon="lock-closed-outline"
        value={password}
        onChangeText={(text) => {
          setPassword(text);
          clearError("password");
        }}
        error={errors.password}
        secureTextEntry
        autoCapitalize="none"
        autoComplete="new-password"
        textContentType="newPassword"
        returnKeyType="next"
        onSubmitEditing={() => confirmRef.current?.focus()}
        editable={!loading}
      />

      <InputField
        inputRef={confirmRef}
        label="Confirm password"
        placeholder="Type your password again"
        icon="lock-closed-outline"
        value={confirm}
        onChangeText={(text) => {
          setConfirm(text);
          clearError("confirm");
        }}
        error={errors.confirm}
        secureTextEntry
        autoCapitalize="none"
        autoComplete="new-password"
        textContentType="newPassword"
        returnKeyType="done"
        onSubmitEditing={handleSignUp}
        editable={!loading}
      />

      <FormError message={formError} />

      <PrimaryButton
        title="Create account"
        onPress={handleSignUp}
        loading={loading}
      />

      <AuthFooterLink
        text="Already have an account?"
        linkLabel="Sign in"
        onPress={() => router.replace("/sign-in")}
        disabled={loading}
      />
    </AuthLayout>
  );
}

const createStyles = (theme: ThemeTokens) => StyleSheet.create({
  successCard: {
    alignItems: "center",
    gap: 14,
    padding: 22,
    borderRadius: radius.lg,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.line,
  },
  successIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: theme.colors.sageTint,
    alignItems: "center",
    justifyContent: "center",
  },
  successText: {
    fontSize: 15,
    lineHeight: 22,
    textAlign: "center",
    color: theme.colors.inkSoft,
  },
});