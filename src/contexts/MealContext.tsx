import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { useAuth } from "@/hooks/useAuth";
import * as mealService from "@/services/mealService";
import {
  cancelMealReminder,
  syncMealReminder,
} from "@/services/mealReminderService";
import type { Meal, MealInput } from "@/types/meal";
import { ApiResponse, ok } from "@/utils/ApiResponse";
import { sortMeals } from "@/utils/meals";

export interface MealContextType {
  /** The signed-in user's meals, newest first. */
  meals: Meal[];
  /** True while the meals are being loaded (first load, or after signing in). */
  isLoading: boolean;
  /** A message when loading the meals failed, otherwise null. */
  error: string | null;
  /** Loads the meals again (for a "Try again" button). */
  refresh: () => void;

  getMeal: (id: string) => Meal | undefined;
  addMeal: (input: MealInput, reminderEnabled: boolean) => Promise<ApiResponse<Meal>>;
  updateMeal: (
    id: string,
    input: MealInput,
    reminderEnabled: boolean,
  ) => Promise<ApiResponse<Meal>>;
  deleteMeal: (id: string) => Promise<ApiResponse<void>>;
}

export const MealContext = createContext<MealContextType | undefined>(undefined);

/** The outcome of one load request. `key` says which request it belongs to. */
type LoadResult = { key: string; meals: Meal[]; error: string | null };

const NO_MEALS: Meal[] = [];

export const MealProvider = ({ children }: { children: ReactNode }) => {
  const { user } = useAuth();
  const userId = user?.id ?? null;

  const [reloadKey, setReloadKey] = useState(0);
  const [result, setResult] = useState<LoadResult | null>(null);

  // Identifies "this user, this load". It changes on sign-in, sign-out and refresh.
  const requestKey = userId ? `${userId}:${reloadKey}` : null;

  // Only a result that belongs to the current request counts. Anything else is
  // stale (another user's meals, or from before a refresh) and is ignored, so the
  // next account never sees old data and no state needs resetting by hand.
  const current = result && result.key === requestKey ? result : null;

  const isLoading = current === null;
  const error = current?.error ?? null;

  useEffect(() => {
    if (!requestKey) return;

    let active = true;
    mealService.listMeals().then((res) => {
      if (!active) return;
      setResult(
        res.success
          ? { key: requestKey, meals: res.data, error: null }
          : { key: requestKey, meals: [], error: res.message },
      );
    });

    return () => {
      active = false;
    };
  }, [requestKey]);

  const meals = current?.meals ?? NO_MEALS;
  const sortedMeals = useMemo(() => sortMeals(meals), [meals]);

  const refresh = useCallback(() => setReloadKey((key) => key + 1), []);

  const getMeal = useCallback(
    (id: string) => meals.find((meal) => meal.id === id),
    [meals],
  );

  const addMeal = useCallback(
    async (input: MealInput, reminderEnabled: boolean): Promise<ApiResponse<Meal>> => {
      const res = await mealService.createMeal(input);
      if (!res.success) return res;

      const meal = res.data;
      setResult((prev) => (prev ? { ...prev, meals: [meal, ...prev.meals] } : prev));

      let message: string | undefined;
      try {
        await syncMealReminder(meal, reminderEnabled);
      } catch (error) {
        console.error("Could not sync the new meal's reminder.", error);
        message = "Meal saved, but its reminder could not be scheduled.";
      }

      return message ? ok(meal, message) : ok(meal);
    },
    [],
  );

  const updateMeal = useCallback(
    async (
      id: string,
      input: MealInput,
      reminderEnabled: boolean,
    ): Promise<ApiResponse<Meal>> => {
      const res = await mealService.updateMeal(id, input);
      if (!res.success) return res;

      const meal = res.data;
      setResult((prev) =>
        prev ? { ...prev, meals: prev.meals.map((m) => (m.id === id ? meal : m)) } : prev,
      );

      let message: string | undefined;
      try {
        await syncMealReminder(meal, reminderEnabled);
      } catch (error) {
        console.error("Could not sync the updated meal's reminder.", error);
        message = "Changes saved, but the reminder could not be updated.";
      }

      return message ? ok(meal, message) : ok(meal);
    },
    [],
  );

  const deleteMeal = useCallback(async (id: string): Promise<ApiResponse<void>> => {
    const res = await mealService.deleteMeal(id);
    if (!res.success) return res;

    let message: string | undefined;
    try {
      await cancelMealReminder(id);
    } catch (error) {
      console.error("Could not cancel the deleted meal's reminder.", error);
      message = "Meal deleted, but its reminder could not be canceled.";
    }

    setResult((prev) =>
      prev ? { ...prev, meals: prev.meals.filter((m) => m.id !== id) } : prev,
    );
    return message ? ok(undefined, message) : res;
  }, []);

  return (
    <MealContext.Provider
      value={{
        meals: sortedMeals,
        isLoading,
        error,
        refresh,
        getMeal,
        addMeal,
        updateMeal,
        deleteMeal,
      }}
    >
      {children}
    </MealContext.Provider>
  );
};