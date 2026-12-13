import { Tabs } from "expo-router";
import { Pressable, StyleSheet } from "react-native";

import { TabBarIcon } from "@/components";
import { colors } from "@/config/theme";

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.sageDeep,
        tabBarInactiveTintColor: colors.muted,
        tabBarLabelStyle: styles.label,
        tabBarStyle: styles.bar,

        tabBarButton: (props) => {
          const { ref, ...buttonProps } = props;
          void ref;

          return (
            <Pressable
              {...buttonProps}
              android_ripple={{
                color: "transparent",
                borderless: false,
              }}
            />
          );
        },

        sceneStyle: { backgroundColor: colors.cream },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Home",
          tabBarIcon: ({ color, focused }) => (
            <TabBarIcon
              name="home-outline"
              focusedName="home"
              color={color}
              focused={focused}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="diary"
        options={{
          title: "Diary",
          tabBarIcon: ({ color, focused }) => (
            <TabBarIcon
              name="book-outline"
              focusedName="book"
              color={color}
              focused={focused}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="profile"
        options={{
          title: "Profile",
          tabBarIcon: ({ color, focused }) => (
            <TabBarIcon
              name="person-outline"
              focusedName="person"
              color={color}
              focused={focused}
            />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  bar: {
    backgroundColor: colors.surface,
    borderTopColor: colors.line,
    borderTopWidth: 0,
    elevation: 0,
  },
  label: {
    fontSize: 12,
    fontWeight: "700",
  },
});