import { ReactNode } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import BrandMark from "@/components/BrandMark";
import { colors, type } from "@/config/theme";

type AuthLayoutProps = {
  title: string;
  subtitle: string;
  /** The form (fields, buttons, links) shown below the title. */
  children: ReactNode;
};

/** Shared page structure for the sign-in and sign-up screens. */
export default function AuthLayout({ title, subtitle, children }: AuthLayoutProps) {
  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.inner}>
            <View style={styles.header}>
              <BrandMark size={72} stacked />
              <Text style={styles.title}>{title}</Text>
              <Text style={styles.subtitle}>{subtitle}</Text>
            </View>

            <View style={styles.form}>{children}</View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.cream,
  },
  flex: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    justifyContent: "center",
    padding: 24,
  },
  inner: {
    width: "100%",
    maxWidth: 440,
    alignSelf: "center",
    gap: 28,
  },
  header: {
    alignItems: "center",
    gap: 10,
  },
  title: {
    ...type.display,
    textAlign: "center",
    marginTop: 12,
  },
  subtitle: {
    ...type.body,
    textAlign: "center",
    color: colors.muted,
  },
  form: {
    gap: 16,
  },
});