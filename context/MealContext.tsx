import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import { createMockMeals, fetchMockMeals } from "@/data/mockMeals";
import { Meal, MealInput } from "@/types/meal";
import { sortMeals } from "@/utils/meals";

// Re-exported so existing `import { Meal } from "context/MealContext"` keeps working.
export type { Meal, MealInput, MealType } from "@/types/meal";

interface MealContextType {
  /** Sorted newest first. */
  meals: Meal[];
  /** True while the (mock) initial fetch is running. */
  isLoading: boolean;
  profileName: string;

  getMeal: (id: string) => Meal | undefined;
  addMeal: (meal: MealInput) => Meal;
  updateMeal: (id: string, meal: MealInput) => void;
  deleteMeal: (id: string) => void;
  clearMeals: () => void;
  resetMeals: () => void;
  setProfileName: (name: string) => void;
}

const MealContext = createContext<MealContextType | undefined>(undefined);

export const MealProvider = ({ children }: { children: ReactNode }) => {
  const [meals, setMeals] = useState<Meal[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [profileName, setProfileName] = useState("Alex");

  // Mock "fetch" on launch. Swap `fetchMockMeals` for a real query later.
  useEffect(() => {
    let cancelled = false;
    fetchMockMeals().then((data) => {
      if (cancelled) return;
      setMeals(data);
      setIsLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const sortedMeals = useMemo(() => sortMeals(meals), [meals]);

  const getMeal = useCallback(
    (id: string) => meals.find((meal) => meal.id === id),
    [meals],
  );

  const addMeal = useCallback((input: MealInput) => {
    const newMeal: Meal = { id: Date.now().toString(), ...input };
    setMeals((prev) => [newMeal, ...prev]);
    return newMeal;
  }, []);

  const updateMeal = useCallback((id: string, input: MealInput) => {
    setMeals((prev) =>
      prev.map((meal) => (meal.id === id ? { ...meal, ...input } : meal)),
    );
  }, []);

  const deleteMeal = useCallback((id: string) => {
    setMeals((prev) => prev.filter((meal) => meal.id !== id));
  }, []);

  const clearMeals = useCallback(() => setMeals([]), []);
  const resetMeals = useCallback(() => setMeals(createMockMeals()), []);

  return (
    <MealContext.Provider
      value={{
        meals: sortedMeals,
        isLoading,
        profileName,
        getMeal,
        addMeal,
        updateMeal,
        deleteMeal,
        clearMeals,
        resetMeals,
        setProfileName,
      }}
    >
      {children}
    </MealContext.Provider>
  );
};

export const useMeals = () => {
  const context = useContext(MealContext);

  if (!context) {
    throw new Error("useMeals must be used inside MealProvider");
  }

  return context;
};
