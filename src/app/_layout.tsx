import { Stack, useRouter } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect, useRef, useState } from "react";

import { KeyboardProvider } from "@/components/common/KeyboardSupport";
import { colors } from "@/config/theme";
import { AuthProvider } from "@/contexts/AuthContext";
import { MealProvider } from "@/contexts/MealContext";
import { ToastProvider } from "@/contexts/ToastContext";
import { useAuth } from "@/hooks";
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
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.cream },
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
  );
}

export default function RootLayout() {
  return (
    <KeyboardProvider>
      <AuthProvider>
        <MealProvider>
          <ToastProvider>
            <StatusBar style="dark" />
            <RootNavigator />
          </ToastProvider>
        </MealProvider>
      </AuthProvider>
    </KeyboardProvider>
  );
}