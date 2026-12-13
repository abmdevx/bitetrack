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
  addMeal: (input: MealInput) => Promise<ApiResponse<Meal>>;
  updateMeal: (id: string, input: MealInput) => Promise<ApiResponse<Meal>>;
  deleteMeal: (id: string) => Promise<ApiResponse<void>>;
}

export const MealContext = createContext<MealContextType | undefined>(undefined);

export const MealProvider = ({ children }: { children: ReactNode }) => {
  const { user } = useAuth();
  const userId = user?.id ?? null;

  const [meals, setMeals] = useState<Meal[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  // Load the meals whenever a user signs in (or "refresh" is called).
  // On sign out the list is cleared, so the next account never sees old data.
  useEffect(() => {
    if (!userId) {
      setMeals([]);
      setError(null);
      setIsLoading(true);
      return;
    }

    let active = true;
    setIsLoading(true);
    setError(null);

    mealService.listMeals().then((res) => {
      if (!active) return;
      if (res.success) setMeals(res.data);
      else setError(res.message);
      setIsLoading(false);
    });

    return () => {
      active = false;
    };
  }, [userId, reloadKey]);

  const sortedMeals = useMemo(() => sortMeals(meals), [meals]);

  const refresh = useCallback(() => setReloadKey((key) => key + 1), []);

  const getMeal = useCallback(
    (id: string) => meals.find((meal) => meal.id === id),
    [meals],
  );

  // NOTE: photos are not saved to Supabase yet (that is the next phase), so the
  // picked image is kept in memory only. It disappears when the meals are reloaded.
  const addMeal = useCallback(async (input: MealInput): Promise<ApiResponse<Meal>> => {
    const res = await mealService.createMeal(input);
    if (!res.success) return res;

    const meal = { ...res.data, imageUri: input.imageUri };
    setMeals((prev) => [meal, ...prev]);
    return ok(meal);
  }, []);

  const updateMeal = useCallback(
    async (id: string, input: MealInput): Promise<ApiResponse<Meal>> => {
      const res = await mealService.updateMeal(id, input);
      if (!res.success) return res;

      const meal = { ...res.data, imageUri: input.imageUri };
      setMeals((prev) => prev.map((m) => (m.id === id ? meal : m)));
      return ok(meal);
    },
    [],
  );

  const deleteMeal = useCallback(async (id: string): Promise<ApiResponse<void>> => {
    const res = await mealService.deleteMeal(id);
    if (res.success) setMeals((prev) => prev.filter((m) => m.id !== id));
    return res;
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