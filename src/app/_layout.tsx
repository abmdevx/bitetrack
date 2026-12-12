import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";

import { colors } from "@/config/theme";
import { AuthProvider } from "@/contexts/AuthContext";
import { MealProvider } from "@/contexts/MealContext";
import { ToastProvider } from "@/contexts/ToastContext";

export default function RootLayout() {
  return (
    <AuthProvider>
      <MealProvider>
        <ToastProvider>
          <StatusBar style="dark" />
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: colors.cream },
            }}
          >
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="(auth)" />
            <Stack.Screen name="meal/[id]" />
            <Stack.Screen
              name="meal-form"
              options={{ presentation: "modal", gestureEnabled: false }}
            />
          </Stack>
        </ToastProvider>
      </MealProvider>
    </AuthProvider>
  );
}