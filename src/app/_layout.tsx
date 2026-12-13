import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";

import { colors } from "@/config/theme";
import { AuthProvider } from "@/contexts/AuthContext";
import { MealProvider } from "@/contexts/MealContext";
import { ToastProvider } from "@/contexts/ToastContext";
import { useAuth } from "@/hooks";

// Keep the splash screen up until we know whether someone is signed in.
SplashScreen.preventAutoHideAsync();

function RootNavigator() {
  const { isAuthenticated, isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading) SplashScreen.hideAsync();
  }, [isLoading]);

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
    <AuthProvider>
      <MealProvider>
        <ToastProvider>
          <StatusBar style="dark" />
          <RootNavigator />
        </ToastProvider>
      </MealProvider>
    </AuthProvider>
  );
}