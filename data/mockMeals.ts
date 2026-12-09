import { Meal } from "@/types/meal";
import { addDays, todayISO } from "@/utils/date";

const photo = (id: string) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=900&q=70`;

/** Dates are relative to today so the dashboard always has fresh-looking data. */
export function createMockMeals(): Meal[] {
  const day = (n: number) => addDays(todayISO(), -n);

  return [
    { id: "m1", name: "Avocado Toast", type: "Breakfast", date: day(0), time: "08:15", notes: "Poached egg, chili flakes and sourdough.", imageUri: photo("1525351484163-7529414344d8") },
    { id: "m2", name: "Chicken Burger", type: "Lunch", date: day(0), time: "13:05", notes: "Chicken burger with a side of sweet potato fries.", imageUri: photo("1568901346375-23c9450c58cd") },

    { id: "m3", name: "Omelette", type: "Breakfast", date: day(1), time: "08:40", notes: "2 eggs, spinach and feta.", imageUri: photo("1510693206972-df098062cb71") },
    { id: "m4", name: "Harvest Salad Bowl", type: "Lunch", date: day(1), time: "12:50", notes: "Quinoa, roasted veg and tahini dressing.", imageUri: photo("1512621776951-a57141f2eefd") },
    { id: "m5", name: "Fresh Berries", type: "Snack", date: day(1), time: "16:10", imageUri: photo("1488477181946-6428a0291777") },
    { id: "m6", name: "Pizza", type: "Dinner", date: day(1), time: "19:30", notes: "Extra cheese.", imageUri: photo("1513104890138-7c749659a591") },

    { id: "m7", name: "Pancake Stack", type: "Breakfast", date: day(2), time: "09:00", notes: "Maple syrup and blueberries.", imageUri: photo("1567620905732-2d1ec7ab7445") },
    { id: "m8", name: "Grilled Salmon", type: "Dinner", date: day(2), time: "20:00", notes: "Lemon butter with asparagus.", imageUri: photo("1467003909585-2f8a72700288") },

    { id: "m9", name: "Club Sandwich", type: "Lunch", date: day(3), time: "13:20", imageUri: photo("1528735602780-2552fd46c7af") },
    { id: "m10", name: "Vegetable Curry", type: "Dinner", date: day(3), time: "19:45", notes: "With basmati rice.", imageUri: photo("1455619452474-d2be8b1e70cd") },

    { id: "m11", name: "Smoothie Bowl", type: "Breakfast", date: day(4), time: "08:30", notes: "Banana, mango and granola.", imageUri: photo("1590301157890-4810ed352733") },
    { id: "m12", name: "Pasta Primavera", type: "Dinner", date: day(4), time: "19:15", imageUri: photo("1473093295043-cdd812d0e601") },
  ];
}

/**
 * Simulates a network request. When Supabase is added, replace the body of
 * this function (and `MealContext`'s calls to it) with the real query.
 */
export function fetchMockMeals(delayMs = 900): Promise<Meal[]> {
  return new Promise((resolve) => {
    setTimeout(() => resolve(createMockMeals()), delayMs);
  });
}
