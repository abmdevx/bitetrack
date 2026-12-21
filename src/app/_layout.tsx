import { Stack, useRouter } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect, useRef, useState } from "react";
import { StyleSheet, View } from "react-native";

import { KeyboardProvider } from "@/components/common/KeyboardSupport";
import OfflineBanner, {
  OFFLINE_BANNER_HEIGHT,
} from "@/components/OfflineBanner";
import { AuthProvider } from "@/contexts/AuthContext";
import { MealProvider } from "@/contexts/MealContext";
import { NetworkStatusProvider } from "@/contexts/NetworkStatusContext";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { ToastProvider } from "@/contexts/ToastContext";
import { useAuth, useNetworkStatus, useTheme } from "@/hooks";
import {
  addMealReminderResponseListener,
  clearLastMealReminderResponse,
  getLastMealReminderMealId,
} from "@/services/mealReminderService";

// Keep the splash screen up until we know whether someone is signed in.
SplashScreen.preventAutoHideAsync();

function RootNavigator() {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useAuth();
  const { isOffline } = useNetworkStatus();
  const { colors, scheme } = useTheme();
  const [pendingReminder, setPendingReminder] = useState(() => {
    const mealId = getLastMealReminderMealId();
    return mealId ? { mealId, sequence: 0 } : null;
  });
  const responseSequence = useRef(0);
  const handledSequence = useRef<number | null>(null);

  useEffect(() => {
    if (!isLoading) SplashScreen.hideAsync();
  }, [isLoading]);

  useEffect(() => {
    const subscription = addMealReminderResponseListener((mealId) => {
      responseSequence.current += 1;
      setPendingReminder({ mealId, sequence: responseSequence.current });
    });
    return () => subscription.remove();
  }, []);

  useEffect(() => {
    if (
      isLoading ||
      !isAuthenticated ||
      !pendingReminder ||
      handledSequence.current === pendingReminder.sequence
    ) {
      return;
    }

    handledSequence.current = pendingReminder.sequence;
    router.push({ pathname: "/meal/[id]", params: { id: pendingReminder.mealId } });
    void clearLastMealReminderResponse().catch((error: unknown) => {
      console.error("Could not clear the handled meal reminder response.", error);
    });
  }, [isAuthenticated, isLoading, pendingReminder, router]);

  if (isLoading) return null;

  return (
    <View style={styles.root}>
      <StatusBar style={scheme === "dark" ? "light" : "dark"} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: {
            backgroundColor: colors.cream,
            paddingTop: isOffline ? OFFLINE_BANNER_HEIGHT : 0,
          },
        }}
      >
        {/* Only reachable when signed in */}
        <Stack.Protected guard={isAuthenticated}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="meal/[id]" />
          <Stack.Screen
            name="meal-form"
            options={{ presentation: "modal", gestureEnabled: false }}
          />
        </Stack.Protected>

        {/* Only reachable when signed out */}
        <Stack.Protected guard={!isAuthenticated}>
          <Stack.Screen name="(auth)" />
        </Stack.Protected>
      </Stack>
      {isOffline && (
        <OfflineBanner
          message={
            isAuthenticated
              ? "You're offline. Reconnect to load or save meals."
              : "You're offline. Connect to sign in or create an account."
          }
        />
      )}
    </View>
  );
}

export default function RootLayout() {
  return (
    <KeyboardProvider>
      <ThemeProvider>
        <NetworkStatusProvider>
          <AuthProvider>
            <MealProvider>
              <ToastProvider>
                <RootNavigator />
              </ToastProvider>
            </MealProvider>
          </AuthProvider>
        </NetworkStatusProvider>
      </ThemeProvider>
    </KeyboardProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});