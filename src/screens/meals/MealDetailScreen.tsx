import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";

import {
  CategoryBadge,
  ConfirmDialog,
  EmptyState,
  FoodImage,
  PrimaryButton,
  Skeleton,
} from "@/components";
import { radius, type ThemeTokens } from "@/config/theme";
import { useToast } from "@/contexts/ToastContext";
import { useGoBack, useMeals, useTheme } from "@/hooks";
import { formatLongDate, formatShortDate, formatTime } from "@/utils/date";

const HERO_HEIGHT = 340;

export default function MealDetailScreen() {
  const theme = useTheme();
  const { colors } = theme;
  const styles = createStyles(theme);
  const router = useRouter();
  const goBack = useGoBack();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getMeal, deleteMeal, isLoading, error, refresh } = useMeals();
  const { showToast } = useToast();

  const [confirmDelete, setConfirmDelete] = useState(false);
  const [leaving, setLeaving] = useState(false);

  const meal = getMeal(id);

  if (isLoading) {
    return (
      <View style={styles.container}>
        <Skeleton height={HERO_HEIGHT} borderRadius={0} />
        <View style={styles.loadingBody}>
          <Skeleton width={120} height={28} borderRadius={14} />
          <Skeleton width="70%" height={36} />
          <Skeleton height={64} borderRadius={radius.lg} />
        </View>
      </View>
    );
  }

  if (!meal) {
    // After a successful delete the meal disappears from the list while we navigate
    // away: stay quiet instead of flashing "not found".
    if (leaving) return <View style={styles.container} />;

    return (
      <SafeAreaView style={styles.container}>
        {error ? (
          <EmptyState
            icon="cloud-offline-outline"
            title="Couldn’t load your meals"
            message={error}
            actionLabel="Try again"
            actionIcon="refresh-outline"
            onActionPress={refresh}
          />
        ) : (
          <EmptyState
            icon="alert-circle-outline"
            title="Meal not found"
            message="This meal may have been deleted."
            actionLabel="Back to diary"
            onActionPress={() => goBack()}
          />
        )}
      </SafeAreaView>
    );
  }

  const handleDelete = async () => {
    setConfirmDelete(false);
    setLeaving(true);

    const response = await deleteMeal(meal.id);
    if (!response.success) {
      setLeaving(false);
      showToast(response.message, "info");
      return;
    }

    showToast(response.message ?? "Meal deleted", response.message ? "info" : "success");
    goBack();
  };

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: insets.bottom + 32 }}
      >
        <View style={styles.hero}>
          <FoodImage uri={meal.imageUri} type={meal.type} style={styles.heroImage} iconSize={72} />
        </View>

        <View style={styles.sheet}>
          <View style={styles.body}>
            <View style={styles.badgeRow}>
              <CategoryBadge type={meal.type} />
            </View>

            <Text style={styles.name}>{meal.name}</Text>
            <Text style={styles.when}>
              {formatLongDate(meal.date)} at {formatTime(meal.time)}
            </Text>

            <View style={styles.infoRow}>
              <InfoTile icon="calendar-outline" label="Date" value={formatShortDate(meal.date, true)} />
              <InfoTile icon="time-outline" label="Time" value={formatTime(meal.time)} />
            </View>

            <View style={styles.notesCard}>
              <View style={styles.notesHeader}>
                <Ionicons name="document-text-outline" size={18} color={colors.sageDark} />
                <Text style={styles.notesTitle}>Notes</Text>
              </View>
              <Text style={[styles.notesText, !meal.notes && styles.notesEmpty]}>
                {meal.notes || "No notes for this meal."}
              </Text>
            </View>

            <View style={styles.actions}>
              <PrimaryButton
                title="Edit meal"
                icon="create-outline"
                onPress={() =>
                  router.push({ pathname: "/meal-form", params: { id: meal.id } })
                }
              />
              <PrimaryButton
                title="Delete meal"
                icon="trash-outline"
                variant="danger"
                onPress={() => setConfirmDelete(true)}
              />
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Floating controls over the photo */}
      <View style={[styles.floating, { top: insets.top + 10 }]} pointerEvents="box-none">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          onPress={() => goBack()}
          style={styles.roundButton}
        >
          <Ionicons name="arrow-back" size={22} color={colors.sageDeep} />
        </Pressable>
      </View>

      <ConfirmDialog
        visible={confirmDelete}
        destructive
        title="Delete this meal?"
        message={`“${meal.name}” will be removed from your diary. This can’t be undone.`}
        confirmLabel="Delete meal"
        onCancel={() => setConfirmDelete(false)}
        onConfirm={handleDelete}
      />
    </View>
  );
}

function InfoTile({
  icon,
  label,
  value,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
}) {
  const theme = useTheme();
  const { colors } = theme;
  const styles = createStyles(theme);
  return (
    <View style={styles.infoTile}>
      <View style={styles.infoIcon}>
        <Ionicons name={icon} size={18} color={colors.sageDark} />
      </View>
      <View style={styles.infoText}>
        <Text style={styles.infoLabel}>{label}</Text>
        <Text style={styles.infoValue} numberOfLines={1}>
          {value}
        </Text>
      </View>
    </View>
  );
}

const createStyles = (theme: ThemeTokens) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.cream,
  },
  loadingBody: {
    padding: 20,
    gap: 16,
  },
  hero: {
    height: HERO_HEIGHT,
    backgroundColor: theme.colors.creamDeep,
  },
  heroImage: {
    width: "100%",
    height: "100%",
  },
  sheet: {
    marginTop: -28,
    backgroundColor: theme.colors.cream,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
  },
  body: {
    padding: 22,
    paddingTop: 24,
    gap: 14,
    width: "100%",
    maxWidth: 640,
    alignSelf: "center",
  },
  badgeRow: {
    flexDirection: "row",
  },
  name: {
    ...theme.type.display,
    fontSize: 34,
    lineHeight: 40,
  },
  when: {
    ...theme.type.body,
    color: theme.colors.muted,
    marginTop: -6,
  },
  infoRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: 6,
  },
  infoTile: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 12,
    borderRadius: radius.lg,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.line,
  },
  infoIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: theme.colors.sageTint,
    alignItems: "center",
    justifyContent: "center",
  },
  infoText: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 12,
    color: theme.colors.muted,
    fontWeight: "600",
  },
  infoValue: {
    fontSize: 15,
    color: theme.colors.ink,
    fontWeight: "700",
  },
  notesCard: {
    padding: 16,
    borderRadius: radius.lg,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.line,
    gap: 8,
  },
  notesHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  notesTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: theme.colors.ink,
  },
  notesText: {
    ...theme.type.body,
    fontSize: 16,
    lineHeight: 24,
  },
  notesEmpty: {
    color: theme.colors.muted,
    fontStyle: "italic",
  },
  actions: {
    gap: 10,
    marginTop: 10,
  },
  floating: {
    position: "absolute",
    left: 16,
    right: 16,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  roundButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: theme.colors.surface,
    alignItems: "center",
    justifyContent: "center",
    ...theme.shadow.card,
  },
});