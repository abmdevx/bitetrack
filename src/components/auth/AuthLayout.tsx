import { useEffect, useState, type ReactNode } from "react";
import { Keyboard, Platform, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import BrandMark from "@/components/BrandMark";
import { KeyboardAwareScrollView } from "@/components/common/KeyboardSupport";
import type { ThemeTokens } from "@/config/theme";
import { useTheme } from "@/hooks";

type AuthLayoutProps = {
  title: string;
  subtitle: string;
  /** The form (fields, buttons, links) shown below the title. */
  children: ReactNode;
};

/** Shared page structure for the sign-in and sign-up screens. */
export default function AuthLayout({ title, subtitle, children }: AuthLayoutProps) {
  const theme = useTheme();
  const styles = createStyles(theme);
  const [keyboardVisible, setKeyboardVisible] = useState(false);

  useEffect(() => {
    const showEvent = Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow";
    const hideEvent = Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide";

    const showSubscription = Keyboard.addListener(showEvent, () => {
      setKeyboardVisible(true);
    });
    const hideSubscription = Keyboard.addListener(hideEvent, () => {
      setKeyboardVisible(false);
    });

    return () => {
      showSubscription.remove();
      hideSubscription.remove();
    };
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAwareScrollView
        style={styles.flex}
        bottomOffset={40}
        contentContainerStyle={[
          styles.content,
          keyboardVisible && styles.contentKeyboard,
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.inner, keyboardVisible && styles.innerKeyboard]}>
          <View
            style={[styles.header, keyboardVisible && styles.headerKeyboard]}
          >
            <BrandMark size={keyboardVisible ? 56 : 72} stacked />
            <Text
              style={[styles.title, keyboardVisible && styles.titleKeyboard]}
            >
              {title}
            </Text>
            <Text style={styles.subtitle}>{subtitle}</Text>
          </View>

          <View style={styles.form}>{children}</View>
        </View>
      </KeyboardAwareScrollView>
    </SafeAreaView>
  );
}

const createStyles = (theme: ThemeTokens) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.cream,
  },
  flex: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    justifyContent: "center",
    padding: 24,
  },
  contentKeyboard: {
    justifyContent: "flex-start",
    paddingVertical: 12,
  },
  inner: {
    width: "100%",
    maxWidth: 440,
    alignSelf: "center",
    gap: 28,
  },
  innerKeyboard: {
    gap: 16,
  },
  header: {
    alignItems: "center",
    gap: 10,
  },
  headerKeyboard: {
    gap: 6,
  },
  title: {
    ...theme.type.display,
    textAlign: "center",
    marginTop: 12,
  },
  titleKeyboard: {
    marginTop: 4,
  },
  subtitle: {
    ...theme.type.body,
    textAlign: "center",
    color: theme.colors.muted,
  },
  form: {
    gap: 16,
  },
});