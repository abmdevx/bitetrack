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
import { colors, type } from "@/config/theme";

export const AuthInputFocusContext = createContext<((target: number) => void) | null>(
  null,
);

type AuthLayoutProps = {
  title: string;
  subtitle: string;
  /** The form (fields, buttons, links) shown below the title. */
  children: ReactNode;
};

/** Shared page structure for the sign-in and sign-up screens. */
export default function AuthLayout({ title, subtitle, children }: AuthLayoutProps) {
  const scrollViewRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const focusedInputTarget = useRef<number | null>(null);
  const keyboardVisibleRef = useRef(false);
  const [keyboardVisible, setKeyboardVisible] = useState(false);

  const handleInputFocus = useCallback((target: number) => {
    focusedInputTarget.current = target;
    if (keyboardVisibleRef.current) {
      scrollViewRef.current?.scrollResponderScrollNativeHandleToKeyboard(
        target,
        16,
        true,
      );
    }
  }, []);

  useEffect(() => {
    const showEvent = Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow";
    const hideEvent = Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide";

    const showSubscription = Keyboard.addListener(showEvent, () => {
      keyboardVisibleRef.current = true;
      setKeyboardVisible(true);

      const target = focusedInputTarget.current;
      if (target !== null) {
        requestAnimationFrame(() => {
          scrollViewRef.current?.scrollResponderScrollNativeHandleToKeyboard(
            target,
            16,
            true,
          );
        });
      }
    });
    const hideSubscription = Keyboard.addListener(hideEvent, () => {
      keyboardVisibleRef.current = false;
      setKeyboardVisible(false);
    });

    return () => {
      showSubscription.remove();
      hideSubscription.remove();
    };
  }, []);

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
    ...type.display,
    textAlign: "center",
    marginTop: 12,
  },
  titleKeyboard: {
    marginTop: 4,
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