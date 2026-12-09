import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";

import { colors } from "@/constants/theme";
import { MealProvider } from "@/context/MealContext";
import { ToastProvider } from "@/context/ToastContext";

export default function RootLayout() {
  return (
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
          <Stack.Screen name="meal/[id]" />
          <Stack.Screen
            name="meal-form"
            options={{ presentation: "modal", gestureEnabled: false }}
          />
        </Stack>
      </ToastProvider>
    </MealProvider>
  );
}
