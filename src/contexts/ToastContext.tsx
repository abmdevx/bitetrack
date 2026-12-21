import { Ionicons } from "@expo/vector-icons";
import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useRef,
  useState,
} from "react";
import { Animated, Platform, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { OFFLINE_BANNER_HEIGHT } from "@/components/OfflineBanner";
import { radius, type ThemeTokens } from "@/config/theme";
import { useTheme } from "@/hooks/useTheme";
import { useNetworkStatus } from "@/hooks/useNetworkStatus";

type ToastTone = "success" | "info";

interface ToastContextType {
  showToast: (message: string, tone?: ToastTone) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

const useNative = Platform.OS !== "web";

export const ToastProvider = ({ children }: { children: ReactNode }) => {
  const insets = useSafeAreaInsets();
  const { isOffline } = useNetworkStatus();
  const theme = useTheme();
  const { colors } = theme;
  const styles = createStyles(theme);
  const [toast, setToast] = useState<{ message: string; tone: ToastTone } | null>(null);
  const [progress] = useState(() => new Animated.Value(0));
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const showToast = useCallback(
    (message: string, tone: ToastTone = "success") => {
      if (timer.current) clearTimeout(timer.current);
      setToast({ message, tone });

      Animated.timing(progress, {
        toValue: 1,
        duration: 220,
        useNativeDriver: useNative,
      }).start();

      timer.current = setTimeout(() => {
        Animated.timing(progress, {
          toValue: 0,
          duration: 200,
          useNativeDriver: useNative,
        }).start(({ finished }) => {
          if (finished) setToast(null);
        });
      }, 2400);
    },
    [progress],
  );

  return (
    <ToastContext.Provider value={{ showToast }}>
      <View style={styles.root}>
        {children}

        {toast && (
          <Animated.View
            pointerEvents="none"
            style={[
              styles.wrap,
              {
                top: insets.top + 8 + (isOffline ? OFFLINE_BANNER_HEIGHT : 0),
                opacity: progress,
                transform: [
                  {
                    translateY: progress.interpolate({
                      inputRange: [0, 1],
                      outputRange: [-16, 0],
                    }),
                  },
                ],
              },
            ]}
          >
            <View style={styles.toast}>
              <View
                style={[
                  styles.iconWrap,
                  toast.tone === "info" && { backgroundColor: colors.orange },
                ]}
              >
                <Ionicons
                  name={toast.tone === "success" ? "checkmark" : "information"}
                  size={14}
                  color={colors.white}
                />
              </View>
              <Text style={styles.text}>{toast.message}</Text>
            </View>
          </Animated.View>
        )}
      </View>
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used inside ToastProvider");
  }
  return context;
};

const createStyles = (theme: ThemeTokens) => StyleSheet.create({
  root: { flex: 1 },
  wrap: {
    position: "absolute",
    left: 20,
    right: 20,
    alignItems: "center",
    zIndex: 100,
  },
  toast: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    maxWidth: 420,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: radius.pill,
    backgroundColor: theme.colors.sageDeep,
    ...theme.shadow.raised,
  },
  iconWrap: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: theme.colors.sage,
    alignItems: "center",
    justifyContent: "center",
  },
  text: {
    color: theme.colors.cream,
    fontSize: 14,
    fontWeight: "600",
    flexShrink: 1,
  },
});
