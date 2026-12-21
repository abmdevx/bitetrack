import { useRouter } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import {
  Card,
  EmptyState,
  MealItem,
  MealListSkeleton,
  PrimaryButton,
  SectionHeader,
  Skeleton,
  StatTile,
  TodayTable,
} from "@/components";
import { MAIN_MEAL_TYPES } from "@/config/meals";
import { radius, type ThemeTokens } from "@/config/theme";
import { useAuth, useMeals, useTheme } from "@/hooks";
import { formatLongDate, greeting, todayISO } from "@/utils/date";
import { countMealsSince, getStreak } from "@/utils/meals";
import { getDisplayName } from "@/utils/user";

export default function HomeScreen() {
  const theme = useTheme();
  const styles = createStyles(theme);
  const router = useRouter();
  const { meals, isLoading, error, refresh } = useMeals();
  const { user } = useAuth();
  const displayName = getDisplayName(user);

  const today = todayISO();
  const todayMeals = meals.filter((m) => m.date === today);
  const loggedMain = MAIN_MEAL_TYPES.filter((t) => todayMeals.some((m) => m.type === t)).length;
  const recent = meals.slice(0, 4);

  const logMeal = (mealType?: string) =>
    router.push({
      pathname: "/meal-form",
      params: mealType ? { type: mealType, date: today } : { date: today },
    });

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.topRow}>
          <View style={styles.greetingWrap}>
            <Text style={styles.date}>{formatLongDate(today)}</Text>
            <Text style={styles.greeting} numberOfLines={2}>
              {greeting()}, {displayName.split(" ")[0]}
            </Text>
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Open profile"
            onPress={() => router.push("/profile")}
            style={styles.avatar}
          >
            <Text style={styles.avatarText}>{(displayName.trim()[0] ?? "?").toUpperCase()}</Text>
          </Pressable>
        </View>

        {!isLoading && error ? (
          // Loading failed: show one clear message instead of misleading empty plates and zeros.
          <Card>
            <EmptyState
              icon="cloud-offline-outline"
              title="Couldn’t load your meals"
              message={error}
              actionLabel="Try again"
              actionIcon="refresh-outline"
              onActionPress={refresh}
            />
          </Card>
        ) : (
          <>
            <Card style={styles.tableCard}>
              <View style={styles.tableHeader}>
                <Text style={styles.tableTitle}>Today&apos;s table</Text>
                {isLoading ? (
                  <Skeleton width={110} height={14} />
                ) : (
                  <Text style={styles.tableCaption}>
                    {loggedMain} of {MAIN_MEAL_TYPES.length} main meals
                  </Text>
                )}
              </View>

              {isLoading ? (
                <View style={styles.plateSkeletons}>
                  {[0, 1, 2, 3].map((i) => (
                    <View key={i} style={styles.plateSkeleton}>
                      <Skeleton width={64} height={64} borderRadius={32} />
                      <Skeleton width={48} height={12} />
                    </View>
                  ))}
                </View>
              ) : (
                <TodayTable
                  meals={todayMeals}
                  onSlotPress={(mealType, meal) =>
                    meal
                      ? router.push({ pathname: "/meal/[id]", params: { id: meal.id } })
                      : logMeal(mealType)
                  }
                />
              )}

              <PrimaryButton
                title="Log a meal"
                icon="add"
                onPress={() => logMeal()}
                style={styles.logButton}
              />
            </Card>

            <View style={styles.stats}>
              {isLoading ? (
                [0, 1, 2].map((i) => (
                  <Skeleton key={i} height={104} borderRadius={radius.lg} style={styles.statSkeleton} />
                ))
              ) : (
                <>
                  <StatTile icon="restaurant-outline" value={todayMeals.length} label="Meals today" />
                  <StatTile icon="calendar-outline" value={countMealsSince(meals, 7)} label="Last 7 days" />
                  <StatTile icon="flame-outline" value={getStreak(meals)} label="Day streak" accent />
                </>
              )}
            </View>

            <View>
              <SectionHeader
                title="Recent meals"
                actionLabel={meals.length > 0 ? "See diary" : undefined}
                onActionPress={() => router.push("/diary")}
              />

              {isLoading ? (
                <MealListSkeleton count={3} />
              ) : recent.length === 0 ? (
                <Card>
                  <EmptyState
                    showBrandMark
                    title="Nothing on the table yet"
                    message="Log what you eat and your latest meals will show up here."
                    actionLabel="Log your first meal"
                    actionIcon="add"
                    onActionPress={() => logMeal()}
                  />
                </Card>
              ) : (
                recent.map((meal) => (
                  <MealItem
                    key={meal.id}
                    name={meal.name}
                    type={meal.type}
                    notes={meal.notes}
                    time={meal.time}
                    date={meal.date}
                    imageUri={meal.imageUri}
                    onPress={() =>
                      router.push({ pathname: "/meal/[id]", params: { id: meal.id } })
                    }
                  />
                ))
              )}
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const createStyles = (theme: ThemeTokens) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.cream,
  },
  content: {
    padding: 20,
    paddingBottom: 32,
    gap: 22,
    width: "100%",
    maxWidth: 640,
    alignSelf: "center",
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 16,
  },
  greetingWrap: {
    flex: 1,
    gap: 4,
  },
  date: {
    ...theme.type.label,
  },
  greeting: {
    ...theme.type.display,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: theme.colors.sageDark,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    color: theme.colors.cream,
    fontSize: 20,
    fontWeight: "700",
  },
  tableCard: {
    gap: 20,
  },
  tableHeader: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "space-between",
  },
  tableTitle: {
    ...theme.type.title,
  },
  tableCaption: {
    fontSize: 13,
    fontWeight: "600",
    color: theme.colors.muted,
  },
  plateSkeletons: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  plateSkeleton: {
    flex: 1,
    alignItems: "center",
    gap: 10,
  },
  logButton: {
    marginTop: 2,
  },
  stats: {
    flexDirection: "row",
    gap: 10,
  },
  statSkeleton: {
    flex: 1,
    width: undefined,
  },
});