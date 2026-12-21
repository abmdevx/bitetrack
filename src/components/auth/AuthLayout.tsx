import {
  createContext,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ComponentRef,
  type ReactNode,
} from "react";
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import BrandMark from "@/components/BrandMark";
import type { ThemeTokens } from "@/config/theme";
import { useTheme } from "@/hooks";

export const AuthInputFocusContext = createContext<(() => void) | null>(null);

const INPUT_FOCUS_SCROLL_STEP = 112;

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
  const scrollViewRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const scrollOffset = useRef(0);
  const keyboardVisibleRef = useRef(false);
  const [keyboardVisible, setKeyboardVisible] = useState(false);

  const scrollToNextField = useCallback(() => {
    const nextOffset = scrollOffset.current + INPUT_FOCUS_SCROLL_STEP;
    scrollOffset.current = nextOffset;
    scrollViewRef.current?.scrollTo({ y: nextOffset, animated: true });
  }, []);

  const handleInputFocus = useCallback(() => {
    if (keyboardVisibleRef.current) {
      scrollToNextField();
    }
  }, [scrollToNextField]);

  useEffect(() => {
    const showEvent = Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow";
    const hideEvent = Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide";

    const showSubscription = Keyboard.addListener(showEvent, () => {
      keyboardVisibleRef.current = true;
      setKeyboardVisible(true);
      requestAnimationFrame(scrollToNextField);
    });
    const hideSubscription = Keyboard.addListener(hideEvent, () => {
      keyboardVisibleRef.current = false;
      setKeyboardVisible(false);
      scrollOffset.current = 0;
      scrollViewRef.current?.scrollTo({ y: 0, animated: true });
    });

    return () => {
      showSubscription.remove();
      hideSubscription.remove();
    };
  }, [scrollToNextField]);

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior="padding"
      >
        <ScrollView
          ref={scrollViewRef}
          contentContainerStyle={[
            styles.content,
            keyboardVisible && styles.contentKeyboard,
          ]}
          keyboardShouldPersistTaps="handled"
          onScroll={(event) => {
            scrollOffset.current = event.nativeEvent.contentOffset.y;
          }}
          scrollEventThrottle={16}
          showsVerticalScrollIndicator={false}
        >
          <AuthInputFocusContext.Provider value={handleInputFocus}>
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
          </AuthInputFocusContext.Provider>
        </ScrollView>
      </KeyboardAvoidingView>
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