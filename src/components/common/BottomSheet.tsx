import { ReactNode, useEffect, useState } from "react";
import {
  Animated,
  Easing,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { radius, type ThemeTokens } from "@/config/theme";
import { useTheme } from "@/hooks";

type BottomSheetProps = {
  visible: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
};

const useNativeDriver = Platform.OS !== "web";

/**
 * Lightweight bottom sheet built on `Modal`. Children are unmounted after the
 * close animation, so any local state inside them resets on every open.
 */
export default function BottomSheet({ visible, onClose, title, children }: BottomSheetProps) {
  const insets = useSafeAreaInsets();
  const theme = useTheme();
  const styles = createStyles(theme);
  // `exited` is true once the close animation has finished. Only animation callbacks
  // change it, so no state is set synchronously inside the effect.
  const [exited, setExited] = useState(!visible);
  const [progress] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (visible) {
      Animated.timing(progress, {
        toValue: 1,
        duration: 260,
        easing: Easing.out(Easing.cubic),
        useNativeDriver,
      }).start(({ finished }) => {
        if (finished) setExited(false);
      });
    } else {
      Animated.timing(progress, {
        toValue: 0,
        duration: 180,
        useNativeDriver,
      }).start(({ finished }) => {
        if (finished) setExited(true);
      });
    }
  }, [visible, progress]);

  // Stay mounted while open, and until the close animation has finished.
  if (!visible && exited) return null;

  return (
    <Modal transparent visible animationType="none" onRequestClose={onClose} statusBarTranslucent>
      <View style={styles.root}>
        <Animated.View
          style={[StyleSheet.absoluteFill, { backgroundColor: theme.colors.overlay, opacity: progress }]}
        >
          <Pressable
            style={styles.flex}
            onPress={onClose}
            accessibilityRole="button"
            accessibilityLabel="Close"
          />
        </Animated.View>

        <Animated.View
          style={[
            styles.sheet,
            {
              paddingBottom: insets.bottom + 20,
              transform: [
                {
                  translateY: progress.interpolate({
                    inputRange: [0, 1],
                    outputRange: [520, 0],
                  }),
                },
              ],
            },
          ]}
        >
          <View style={styles.handle} />
          {title && <Text style={styles.title}>{title}</Text>}
          {children}
        </Animated.View>
      </View>
    </Modal>
  );
}

const createStyles = (theme: ThemeTokens) => StyleSheet.create({
  root: { flex: 1, justifyContent: "flex-end" },
  flex: { flex: 1 },
  sheet: {
    backgroundColor: theme.colors.cream,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    paddingHorizontal: 20,
    paddingTop: 10,
    width: "100%",
    maxWidth: 560,
    alignSelf: "center",
  },
  handle: {
    alignSelf: "center",
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: theme.colors.line,
    marginBottom: 16,
  },
  title: {
    ...theme.type.title,
    marginBottom: 16,
  },
});