
import { useRouter } from "expo-router";
import { useRef, useState, type ComponentRef } from "react";
import { TextInput } from "react-native";

import {
  AuthFooterLink,
  AuthLayout,
  FormError,
  InputField,
  PrimaryButton,
} from "@/components";
import { useAuth, useNetworkStatus } from "@/hooks";
import { validateEmail, validateSignInPassword } from "@/utils/validation";

export default function SignInScreen() {
  const { signIn } = useAuth();
  const { isOffline } = useNetworkStatus();
  const router = useRouter();
  const passwordRef = useRef<ComponentRef<typeof TextInput>>(null);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSignIn = async () => {
    if (loading) return;

    const nextErrors = {
      email: validateEmail(email),
      password: validateSignInPassword(password),
    };
    setErrors(nextErrors);
    setFormError(null);
    if (nextErrors.email || nextErrors.password) return;

    if (isOffline) {
      setFormError("No internet connection. Connect to the internet and try again.");
      return;
    }

    setLoading(true);

    try {
      const response = await signIn({
        email: email.trim(),
        password,
      });

      if (!response.success) {
        setFormError(response.message);
        return;
      }

      router.replace("/(tabs)");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Welcome back" subtitle="Sign in to see your meal diary.">
      <InputField
        label="Email"
        placeholder="you@example.com"
        icon="mail-outline"
        value={email}
        onChangeText={(text) => {
          setEmail(text);
          if (errors.email) setErrors((e) => ({ ...e, email: undefined }));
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
        placeholder="Your password"
        icon="lock-closed-outline"
        value={password}
        onChangeText={(text) => {
          setPassword(text);
          if (errors.password) setErrors((e) => ({ ...e, password: undefined }));
        }}
        error={errors.password}
        secureTextEntry
        autoCapitalize="none"
        autoComplete="current-password"
        textContentType="password"
        returnKeyType="done"
        onSubmitEditing={handleSignIn}
        editable={!loading}
      />

      <FormError message={formError} />

      <PrimaryButton
        title="Sign in"
        onPress={handleSignIn}
        loading={loading}
      />

      <AuthFooterLink
        text="No account yet?"
        linkLabel="Sign up"
        onPress={() => router.replace("/sign-up")}
        disabled={loading}
      />
    </AuthLayout>
  );
}