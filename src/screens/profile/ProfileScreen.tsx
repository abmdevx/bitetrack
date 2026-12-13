import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import {
  BottomSheet,
  Card,
  ConfirmDialog,
  Header,
  InputField,
  PrimaryButton,
  SectionHeader,
  Skeleton,
  StatTile,
} from "@/components";
import { MEAL_TYPES, MEAL_TYPE_META } from "@/config/meals";
import { colors, displayFont, radius, type } from "@/config/theme";
import { useMeals } from "@/contexts/MealContext";
import { useToast } from "@/contexts/ToastContext";
import { useAuth } from "@/hooks";
import { updateDisplayName } from "@/services/authService";
import { countByType, getStreak } from "@/utils/meals";
import { getDisplayName } from "@/utils/user";

type PendingAction = "clear" | "reset" | null;

export default function ProfileScreen() {
  const { meals, isLoading, clearMeals, resetMeals } = useMeals();
  const { user, signOut } = useAuth();
  const { showToast } = useToast();

  const displayName = getDisplayName(user);

  const [editing, setEditing] = useState(false);
  const [nameDraft, setNameDraft] = useState(displayName);
  const [savingName, setSavingName] = useState(false);
  const [pending, setPending] = useState<PendingAction>(null);
  const [signOutOpen, setSignOutOpen] = useState(false);

  const counts = countByType(meals);
  const daysTracked = new Set(meals.map((m) => m.date)).size;
  const topType = MEAL_TYPES.reduce((best, t) => (counts[t] > counts[best] ? t : best), MEAL_TYPES[0]);
  const maxCount = Math.max(1, ...MEAL_TYPES.map((t) => counts[t]));

  const openEditor = () => {
    setNameDraft(displayName);
    setEditing(true);
  };

  const saveName = async () => {
    const trimmed = nameDraft.trim();
    if (!trimmed || savingName) return;

    // Nothing changed: just close the sheet.
    if (trimmed === displayName) {
      setEditing(false);
      return;
    }

    setSavingName(true);
    const response = await updateDisplayName(trimmed);
    setSavingName(false);

    if (!response.success) {
      showToast(response.message, "info");
      return;
    }

    setEditing(false);
    showToast("Name updated");
  };

  const handleSignOut = async () => {
    setSignOutOpen(false);
    const response = await signOut();
    // On success the route guard moves you to the sign-in screen automatically.
    if (!response.success) showToast(response.message, "info");
  };

  const confirmPending = () => {
    if (pending === "clear") {
      clearMeals();
      showToast("All meals cleared", "info");
    } else if (pending === "reset") {
      resetMeals();
      showToast("Sample meals restored");
    }
    setPending(null);
  };

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Header title="Profile" />

        <Card style={styles.identity}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{(displayName.trim()[0] ?? "?").toUpperCase()}</Text>
          </View>

          <View style={styles.identityText}>
            <Text style={styles.name} numberOfLines={1}>
              {displayName}
            </Text>
            <Text style={styles.sub}>
              {isLoading
                ? "Loading…"
                : meals.length === 0
                  ? "No meals logged yet"
                  : `${meals.length} ${meals.length === 1 ? "meal" : "meals"} across ${daysTracked} ${daysTracked === 1 ? "day" : "days"}`}
            </Text>
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Edit name"
            onPress={openEditor}
            style={styles.editButton}
          >
            <Ionicons name="pencil" size={18} color={colors.sageDark} />
          </Pressable>
        </Card>

        <View style={styles.statRow}>
          {isLoading ? (
            [0, 1].map((i) => <Skeleton key={i} height={104} borderRadius={radius.lg} style={styles.flex} />)
          ) : (
            <>
              <StatTile icon="restaurant-outline" value={meals.length} label="Meals logged" />
              <StatTile icon="flame-outline" value={getStreak(meals)} label="Day streak" accent />
            </>
          )}
        </View>

        <View>
          <SectionHeader
            title="What you eat"
            caption={meals.length > 0 ? `Mostly ${topType.toLowerCase()}` : undefined}
          />
          <Card style={styles.mix}>
            {MEAL_TYPES.map((t) => {
              const meta = MEAL_TYPE_META[t];
              return (
                <View key={t} style={styles.mixRow}>
                  <View style={[styles.mixIcon, { backgroundColor: meta.tint }]}>
                    <Ionicons name={meta.icon} size={16} color={meta.fg} />
                  </View>
                  <Text style={styles.mixLabel}>{t}</Text>
                  <View style={styles.track}>
                    <View
                      style={[
                        styles.fill,
                        { width: `${(counts[t] / maxCount) * 100}%`, backgroundColor: meta.fg },
                      ]}
                    />
                  </View>
                  <Text style={styles.mixCount}>{counts[t]}</Text>
                </View>
              );
            })}
          </Card>
        </View>

        <View>
          <SectionHeader title="Your data" />
          <Card style={styles.actions}>
            <Text style={styles.actionNote}>
              Meals are stored on this device only for now and reset when the app restarts.
            </Text>
            <PrimaryButton
              title="Restore sample meals"
              icon="refresh-outline"
              variant="secondary"
              onPress={() => setPending("reset")}
            />
            <PrimaryButton
              title="Clear all meals"
              icon="trash-outline"
              variant="danger"
              disabled={meals.length === 0}
              onPress={() => setPending("clear")}
            />
          </Card>
        </View>

        <View style={styles.account}>
          {!!user?.email && <Text style={styles.accountNote}>Signed in as {user.email}</Text>}
          <PrimaryButton
            title="Sign out"
            icon="log-out-outline"
            variant="secondary"
            onPress={() => setSignOutOpen(true)}
          />
        </View>
      </ScrollView>

      <BottomSheet visible={editing} onClose={() => setEditing(false)} title="Your name">
        <View style={styles.sheetBody}>
          <InputField
            placeholder="Enter your name"
            value={nameDraft}
            onChangeText={setNameDraft}
            maxLength={24}
            icon="person-outline"
            autoFocus
          />
          <PrimaryButton
            title="Save name"
            onPress={saveName}
            loading={savingName}
            disabled={!nameDraft.trim()}
          />
        </View>
      </BottomSheet>

      <ConfirmDialog
        visible={pending !== null}
        destructive={pending === "clear"}
        icon={pending === "reset" ? "refresh-outline" : undefined}
        title={pending === "clear" ? "Clear all meals?" : "Restore sample meals?"}
        message={
          pending === "clear"
            ? "Every meal in your diary will be removed. This can’t be undone."
            : "Your current meals will be replaced with the sample data."
        }
        confirmLabel={pending === "clear" ? "Clear meals" : "Restore"}
        onCancel={() => setPending(null)}
        onConfirm={confirmPending}
      />

      <ConfirmDialog
        visible={signOutOpen}
        title="Sign out?"
        message="You will need to sign in again to see your meals."
        confirmLabel="Sign out"
        icon="log-out-outline"
        onCancel={() => setSignOutOpen(false)}
        onConfirm={handleSignOut}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.cream,
  },
  content: {
    padding: 20,
    paddingTop: 12,
    paddingBottom: 32,
    gap: 22,
    width: "100%",
    maxWidth: 640,
    alignSelf: "center",
  },
  flex: {
    flex: 1,
    width: undefined,
  },
  identity: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.sageDark,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    fontFamily: displayFont,
    fontSize: 28,
    fontWeight: "700",
    color: colors.cream,
  },
  identityText: {
    flex: 1,
    gap: 2,
  },
  name: {
    ...type.title,
  },
  sub: {
    fontSize: 13,
    color: colors.muted,
  },
  editButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.sageTint,
    alignItems: "center",
    justifyContent: "center",
  },
  statRow: {
    flexDirection: "row",
    gap: 10,
  },
  mix: {
    gap: 14,
  },
  mixRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  mixIcon: {
    width: 30,
    height: 30,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  mixLabel: {
    width: 78,
    fontSize: 14,
    fontWeight: "600",
    color: colors.ink,
  },
  track: {
    flex: 1,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.creamDeep,
    overflow: "hidden",
  },
  fill: {
    height: "100%",
    borderRadius: 4,
  },
  mixCount: {
    width: 22,
    textAlign: "right",
    fontSize: 14,
    fontWeight: "700",
    color: colors.inkSoft,
  },
  actions: {
    gap: 12,
  },
  actionNote: {
    ...type.body,
    fontSize: 14,
    color: colors.muted,
  },
  account: {
    gap: 10,
  },
  accountNote: {
    fontSize: 13,
    textAlign: "center",
    color: colors.muted,
  },
  sheetBody: {
    gap: 12,
  },
});