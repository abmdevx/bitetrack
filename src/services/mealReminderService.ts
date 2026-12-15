import * as Notifications from "expo-notifications";
import { AndroidImportance } from "expo-notifications";
import { Platform } from "react-native";

import "@/config/installStorage";
import type { Meal } from "@/types/meal";
import { isFutureDateTime, toLocalDateTime } from "@/utils/date";

const STORAGE_KEY = "bitetrack:meal-reminders:v1";
const CHANNEL_ID = "meal-reminders";

type MealReminderMap = Record<string, string>;
let androidChannelPromise: Promise<string | undefined> | undefined;

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

function readReminderMap(): MealReminderMap {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) return {};

  let parsed: unknown;
  try {
    parsed = JSON.parse(stored);
  } catch {
    throw new Error("Saved meal reminders could not be read.");
  }

  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
    throw new Error("Saved meal reminders have an invalid format.");
  }

  const reminderMap: MealReminderMap = {};
  for (const [mealId, notificationId] of Object.entries(parsed)) {
    if (typeof notificationId !== "string") {
      throw new Error("Saved meal reminders have an invalid format.");
    }
    reminderMap[mealId] = notificationId;
  }

  return reminderMap;
}

function writeReminderMap(reminderMap: MealReminderMap): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(reminderMap));
}

function ensureAndroidChannel(): Promise<string | undefined> {
  if (Platform.OS !== "android") return Promise.resolve(undefined);
  if (androidChannelPromise) return androidChannelPromise;

  androidChannelPromise = Notifications.setNotificationChannelAsync(CHANNEL_ID, {
    name: "Meal reminders",
    importance: AndroidImportance.DEFAULT,
    lightColor: "#4D6A52",
    vibrationPattern: [0, 250, 250, 250],
  })
    .then((channel) => (channel ? CHANNEL_ID : undefined))
    .catch((error: unknown) => {
      console.warn(
        "Could not create the Android meal-reminder channel; using the default channel.",
        error,
      );
      return undefined;
    });

  return androidChannelPromise;
}

export function hasMealReminder(mealId: string): boolean {
  return Boolean(readReminderMap()[mealId]);
}

export async function requestMealReminderPermission(): Promise<boolean> {
  await ensureAndroidChannel();

  const currentPermission = await Notifications.getPermissionsAsync();
  if (currentPermission.granted) return true;

  const requestedPermission = await Notifications.requestPermissionsAsync();
  return requestedPermission.granted;
}

export async function cancelMealReminder(mealId: string): Promise<void> {
  const reminderMap = readReminderMap();
  const notificationId = reminderMap[mealId];
  if (!notificationId) return;

  await Notifications.cancelScheduledNotificationAsync(notificationId);
  delete reminderMap[mealId];
  writeReminderMap(reminderMap);
}

export async function cancelAllMealReminders(): Promise<void> {
  await Notifications.cancelAllScheduledNotificationsAsync();
  await Notifications.dismissAllNotificationsAsync();
  await Notifications.clearLastNotificationResponseAsync();
  localStorage.removeItem(STORAGE_KEY);
}

export async function syncMealReminder(meal: Meal, enabled: boolean): Promise<void> {
  if (!enabled || !isFutureDateTime(meal.date, meal.time)) {
    await cancelMealReminder(meal.id);
    return;
  }

  if (!(await Notifications.getPermissionsAsync()).granted) {
    throw new Error("Notification permission is not enabled.");
  }

  const channelId = await ensureAndroidChannel();
  await cancelMealReminder(meal.id);

  const notificationId = await Notifications.scheduleNotificationAsync({
    content: {
      title: "Meal reminder",
      body: `It's time for ${meal.name}.`,
      data: { mealId: meal.id },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: toLocalDateTime(meal.date, meal.time),
      ...(channelId ? { channelId } : {}),
    },
  });

  try {
    const reminderMap = readReminderMap();
    reminderMap[meal.id] = notificationId;
    writeReminderMap(reminderMap);
  } catch (error) {
    await Notifications.cancelScheduledNotificationAsync(notificationId);
    throw error;
  }
}

function mealIdFromResponse(response: Notifications.NotificationResponse | null): string | null {
  const mealId = response?.notification.request.content.data?.mealId;
  return typeof mealId === "string" ? mealId : null;
}

export function getLastMealReminderMealId(): string | null {
  return mealIdFromResponse(Notifications.getLastNotificationResponse());
}

export function addMealReminderResponseListener(
  onMealReminder: (mealId: string) => void,
): { remove: () => void } {
  return Notifications.addNotificationResponseReceivedListener((response) => {
    const mealId = mealIdFromResponse(response);
    if (mealId) onMealReminder(mealId);
  });
}

export function clearLastMealReminderResponse(): Promise<void> {
  return Notifications.clearLastNotificationResponseAsync();
}
