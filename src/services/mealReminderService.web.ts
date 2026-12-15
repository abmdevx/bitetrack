import type { Meal } from "@/types/meal";

export function hasMealReminder(_mealId: string): boolean {
  return false;
}

export async function requestMealReminderPermission(): Promise<boolean> {
  return false;
}

export async function cancelMealReminder(_mealId: string): Promise<void> {}

export async function cancelAllMealReminders(): Promise<void> {}

export async function syncMealReminder(_meal: Meal, _enabled: boolean): Promise<void> {}

export function getLastMealReminderMealId(): string | null {
  return null;
}

export function addMealReminderResponseListener(
  _onMealReminder: (mealId: string) => void,
): { remove: () => void } {
  return { remove() {} };
}

export async function clearLastMealReminderResponse(): Promise<void> {}
