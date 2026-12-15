import { useCallback, useState } from "react";
import { Platform } from "react-native";

import { useToast } from "@/contexts/ToastContext";
import {
  hasMealReminder,
  requestMealReminderPermission,
} from "@/services/mealReminderService";

export function useMealReminder(mealId?: string) {
  const { showToast } = useToast();
  const [initialReminderEnabled] = useState(
    () => Platform.OS !== "web" && (mealId ? hasMealReminder(mealId) : true),
  );
  const [reminderEnabled, setReminderEnabled] = useState(initialReminderEnabled);
  const [isRequestingPermission, setIsRequestingPermission] = useState(false);

  const requestPermission = useCallback(async () => {
    setIsRequestingPermission(true);
    try {
      return await requestMealReminderPermission();
    } finally {
      setIsRequestingPermission(false);
    }
  }, []);

  const onReminderChange = useCallback(
    async (enabled: boolean) => {
      if (!enabled) {
        setReminderEnabled(false);
        return;
      }

      try {
        const granted = await requestPermission();
        if (granted) {
          setReminderEnabled(true);
        } else {
          showToast("Allow notifications in Settings to use meal reminders.", "info");
        }
      } catch (error) {
        console.error("Could not request meal reminder permission.", error);
        showToast("Could not enable meal reminders.", "info");
      }
    },
    [requestPermission, showToast],
  );

  return {
    initialReminderEnabled,
    reminderEnabled,
    isRequestingPermission,
    requestPermission,
    onReminderChange,
  };
}
