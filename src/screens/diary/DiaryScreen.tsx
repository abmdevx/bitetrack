import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, SectionList, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import {
  ConfirmDialog,
  EmptyState,
  FilterChips,
  Header,
  MealItem,
  MealListSkeleton,
  SearchBar,
} from "@/components";
import { MEAL_TYPES } from "@/config/meals";
import type { ThemeTokens } from "@/config/theme";
import { useToast } from "@/contexts/ToastContext";
import { useMeals, useTheme } from "@/hooks";
import { Meal, MealType } from "@/types/meal";
import { groupMealsByDate, matchesQuery } from "@/utils/meals";

type Filter = "All" | MealType;
const FILTERS: Filter[] = ["All", ...MEAL_TYPES];

export default function DiaryScreen() {
  const theme = useTheme();
  const { colors } = theme;
  const styles = createStyles(theme);
  const router = useRouter();
  const { meals, isLoading, error, refresh, deleteMeal } = useMeals();
  const { showToast } = useToast();

  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("All");
  const [mealToDelete, setMealToDelete] = useState<Meal | null>(null);

  const filtered = meals.filter(
    (meal) => (filter === "All" || meal.type === filter) && matchesQuery(meal, query),
  );
  const sections = groupMealsByDate(filtered);
  const isFiltering = query.trim().length > 0 || filter !== "All";

  const clearFilters = () => {
    setQuery("");
    setFilter("All");
  };

  const confirmDelete = async () => {
    if (!mealToDelete) return;

    const meal = mealToDelete;
    setMealToDelete(null);

    const response = await deleteMeal(meal.id);
    if (response.success) {
      showToast(response.message ?? "Meal deleted", response.message ? "info" : "success");
    }
    else showToast(response.message, "info");
  };

  const renderEmpty = () => {
    if (isLoading) return <MealListSkeleton count={5} />;

    if (error) {
      return (
        <EmptyState
          icon="cloud-offline-outline"
          title="Couldn’t load your meals"
          message={error}
          actionLabel="Try again"
          actionIcon="refresh-outline"
          onActionPress={refresh}
        />
      );
    }

    if (isFiltering) {
      return (
        <EmptyState
          icon="search-outline"
          title="No meals found"
          message="Nothing matches your search and filters. Try a different word or category."
          actionLabel="Clear filters"
          onActionPress={clearFilters}
        />
      );
    }

    return (
      <EmptyState
        showBrandMark
        title="Your diary is empty"
        message="Every meal you log is saved here, grouped by day."
        actionLabel="Log your first meal"
        actionIcon="add"
        onActionPress={() => router.push("/meal-form")}
      />
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <View style={styles.top}>
        <Header
          title="Meal diary"
          subtitle={
            isLoading
              ? "Loading your meals…"
              : error
                ? "Couldn’t load your meals"
                : `${filtered.length} ${filtered.length === 1 ? "meal" : "meals"}${isFiltering ? " found" : " logged"}`
          }
          right={
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Add a meal"
              onPress={() => router.push("/meal-form")}
              style={({ pressed }) => [styles.addButton, pressed && { opacity: 0.85 }]}
            >
              <Ionicons name="add" size={26} color={colors.cream} />
            </Pressable>
          }
        />

        <View style={styles.controls}>
          <SearchBar value={query} onChangeText={setQuery} placeholder="Search meals or notes" />
          <FilterChips options={FILTERS} selected={filter} onSelect={setFilter} />
        </View>
      </View>

      <SectionList
        sections={sections}
        keyExtractor={(item) => item.id}
        stickySectionHeadersEnabled
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        renderSectionHeader={({ section }) => (
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>{section.title}</Text>
            <Text style={styles.sectionCount}>
              {section.data.length} {section.data.length === 1 ? "meal" : "meals"}
            </Text>
          </View>
        )}
        renderItem={({ item }) => (
          <MealItem
            name={item.name}
            type={item.type}
            notes={item.notes}
            time={item.time}
            imageUri={item.imageUri}
            onPress={() => router.push({ pathname: "/meal/[id]", params: { id: item.id } })}
            onDelete={() => setMealToDelete(item)}
          />
        )}
        ListEmptyComponent={renderEmpty}
      />

      <ConfirmDialog
        visible={!!mealToDelete}
        destructive
        title="Delete this meal?"
        message={
          mealToDelete
            ? `“${mealToDelete.name}” will be removed from your diary. This can’t be undone.`
            : ""
        }
        confirmLabel="Delete meal"
        onCancel={() => setMealToDelete(null)}
        onConfirm={confirmDelete}
      />
    </SafeAreaView>
  );
}

const createStyles = (theme: ThemeTokens) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.cream,
  },
  top: {
    paddingHorizontal: 20,
    paddingTop: 12,
    width: "100%",
    maxWidth: 640,
    alignSelf: "center",
  },
  controls: {
    gap: 12,
    marginTop: -4,
    paddingBottom: 8,
  },
  addButton: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: theme.colors.sageDark,
    alignItems: "center",
    justifyContent: "center",
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 32,
    width: "100%",
    maxWidth: 640,
    alignSelf: "center",
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "space-between",
    backgroundColor: theme.colors.cream,
    paddingTop: 14,
    paddingBottom: 10,
  },
  sectionTitle: {
    ...theme.type.title,
    fontSize: 19,
  },
  sectionCount: {
    fontSize: 13,
    color: theme.colors.muted,
    fontWeight: "600",
  },
});