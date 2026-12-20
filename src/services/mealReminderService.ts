import * as Notifications from "expo-notifications";
import { AndroidImportance } from "expo-notifications";
import { Directory, File, Paths } from "expo-file-system";
import { Platform } from "react-native";

import "@/config/installStorage";
import type { Meal } from "@/types/meal";
import { isFutureDateTime, toLocalDateTime } from "@/utils/date";

const STORAGE_KEY = "bitetrack:meal-reminders:v1";
const CHANNEL_ID = "meal-reminders";

type MealReminder = {
  notificationId: string;
  imageUri?: string;
};
type MealReminderMap = Record<string, MealReminder>;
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
  for (const [mealId, storedReminder] of Object.entries(parsed)) {
    if (typeof storedReminder === "string") {
      reminderMap[mealId] = { notificationId: storedReminder };
      continue;
    }
    if (
      typeof storedReminder !== "object" ||
      storedReminder === null ||
      Array.isArray(storedReminder) ||
      typeof storedReminder.notificationId !== "string" ||
      (storedReminder.imageUri !== undefined &&
        typeof storedReminder.imageUri !== "string")
    ) {
      throw new Error("Saved meal reminders have an invalid format.");
    }
    reminderMap[mealId] = storedReminder;
  }

  return reminderMap;
}

function writeReminderMap(reminderMap: MealReminderMap): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(reminderMap));
}

function removeReminderImage(imageUri?: string): void {
  if (!imageUri) return;

  try {
    const imageDirectory = new Directory(
      Paths.document,
      "meal-reminder-images",
    ).uri;
    if (!imageUri.startsWith(imageDirectory)) return;

    const file = new File(imageUri);
    if (file.exists) file.delete();
  } catch (error) {
    console.warn("Could not remove a cached meal reminder image.", error);
  }
}

function getImageExtension(meal: Meal): string {
  const imagePath = meal.imagePath ?? meal.imageUri ?? "";
  const extension = imagePath
    .split(/[?#]/)[0]
    ?.match(/\.([^.\\/]+)$/)?.[1]
    ?.toLowerCase();

  return extension === "jpeg" ? "jpg" : extension || "jpg";
}

async function prepareReminderImage(meal: Meal): Promise<string | undefined> {
  const source = meal.imageUri;
  if (!source) return undefined;

  if (!/^(file|content|https?):/i.test(source)) {
    throw new Error("Meal reminder image must be a local file or an HTTP URL.");
  }

  const extension = getImageExtension(meal);
  if (
    Platform.OS === "ios" &&
    !["jpg", "png", "gif"].includes(extension)
  ) {
    throw new Error(`The ${extension} format is not supported in iOS notifications.`);
  }

  const directory = new Directory(Paths.document, "meal-reminder-images");
  if (!directory.exists) directory.create({ intermediates: true });

  const destination = new File(
    directory,
    `${meal.id}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${extension}`,
  );

  try {
    if (/^(file|content):/i.test(source)) {
      await new File(source).copy(destination);
    } else {
      await File.downloadFileAsync(source, destination);
    }
    if (Platform.OS === "ios" && (destination.size ?? 0) > 10 * 1024 * 1024) {
      throw new Error("The meal photo is too large to attach to an iOS notification.");
    }
    return destination.uri;
  } catch (error) {
    if (destination.exists) destination.delete();
    throw error;
  }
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
  return Boolean(readReminderMap()[mealId]?.notificationId);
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
  const reminder = reminderMap[mealId];
  if (!reminder) return;

  await Notifications.cancelScheduledNotificationAsync(reminder.notificationId);
  delete reminderMap[mealId];
  writeReminderMap(reminderMap);
  removeReminderImage(reminder.imageUri);
}

export async function cancelAllMealReminders(): Promise<void> {
  const reminders = Object.values(readReminderMap());
  await Notifications.cancelAllScheduledNotificationsAsync();
  await Notifications.dismissAllNotificationsAsync();
  await Notifications.clearLastNotificationResponseAsync();
  localStorage.removeItem(STORAGE_KEY);
  for (const reminder of reminders) {
    removeReminderImage(reminder.imageUri);
  }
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
  let imageUri: string | undefined;
  try {
    imageUri = await prepareReminderImage(meal);
  } catch (error) {
    console.warn(
      `Could not prepare the photo for the "${meal.name}" reminder; scheduling it with the app icon instead.`,
      error,
    );
  }

  try {
    await cancelMealReminder(meal.id);
  } catch (error) {
    removeReminderImage(imageUri);
    throw error;
  }

  let notificationId: string;
  try {
    notificationId = await Notifications.scheduleNotificationAsync({
      content: {
        title: "Meal reminder",
        body: `It's time for ${meal.name}.`,
        data: { mealId: meal.id },
        ...(imageUri ? { image: imageUri } : {}),
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: toLocalDateTime(meal.date, meal.time),
        ...(channelId ? { channelId } : {}),
      },
    });
  } catch (error) {
    removeReminderImage(imageUri);
    throw error;
  }

  try {
    const reminderMap = readReminderMap();
    reminderMap[meal.id] = { notificationId, imageUri };
    writeReminderMap(reminderMap);
  } catch (error) {
    await Notifications.cancelScheduledNotificationAsync(notificationId);
    removeReminderImage(imageUri);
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
