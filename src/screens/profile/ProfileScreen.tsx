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
import { getMealTypeMeta, MEAL_TYPES } from "@/config/meals";
import { displayFont, radius, type ThemeTokens } from "@/config/theme";
import { useToast } from "@/contexts/ToastContext";
import { useAuth, useMeals, useTheme } from "@/hooks";
import { updateDisplayName } from "@/services/authService";
import { countByType, getStreak } from "@/utils/meals";
import { getDisplayName } from "@/utils/user";

export default function ProfileScreen() {
  const theme = useTheme();
  const { colors } = theme;
  const styles = createStyles(theme);
  const { meals, isLoading, error } = useMeals();
  const { user, signOut } = useAuth();
  const { showToast } = useToast();
  const mealTypeMeta = getMealTypeMeta(colors);

  const displayName = getDisplayName(user);

  const [editing, setEditing] = useState(false);
  const [nameDraft, setNameDraft] = useState(displayName);
  const [savingName, setSavingName] = useState(false);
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
                : error
                  ? "Couldn’t load your meals"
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
              const meta = mealTypeMeta[t];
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
          <SectionHeader title="Appearance" caption="Choose how BiteTrack looks" />
          <Card style={styles.appearance}>
            {([
              ["system", "System", "Match your device setting"],
              ["light", "Light", "Use the light theme"],
              ["dark", "Dark", "Use the dark theme"],
            ] as const).map(([preference, label, description]) => {
              const selected = theme.preference === preference;
              return (
                <Pressable
                  key={preference}
                  accessibilityRole="radio"
                  accessibilityState={{ selected }}
                  onPress={() => theme.setPreference(preference)}
                  style={styles.appearanceOption}
                >
                  <View style={styles.appearanceText}>
                    <Text style={styles.appearanceLabel}>{label}</Text>
                    <Text style={styles.appearanceDescription}>{description}</Text>
                  </View>
                  <Ionicons
                    name={selected ? "radio-button-on" : "radio-button-off"}
                    size={21}
                    color={selected ? colors.sageDark : colors.muted}
                  />
                </Pressable>
              );
            })}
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

const createStyles = (theme: ThemeTokens) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.cream,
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
    backgroundColor: theme.colors.sageDark,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    fontFamily: displayFont,
    fontSize: 28,
    fontWeight: "700",
    color: theme.colors.cream,
  },
  identityText: {
    flex: 1,
    gap: 2,
  },
  name: {
    ...theme.type.title,
  },
  sub: {
    fontSize: 13,
    color: theme.colors.muted,
  },
  editButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: theme.colors.sageTint,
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
  appearance: {
    gap: 4,
  },
  appearanceOption: {
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    paddingVertical: 8,
  },
  appearanceText: {
    flex: 1,
    gap: 2,
  },
  appearanceLabel: {
    fontSize: 15,
    fontWeight: "600",
    color: theme.colors.ink,
  },
  appearanceDescription: {
    fontSize: 12,
    color: theme.colors.muted,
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
    color: theme.colors.ink,
  },
  track: {
    flex: 1,
    height: 8,
    borderRadius: 4,
    backgroundColor: theme.colors.creamDeep,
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
    color: theme.colors.inkSoft,
  },
  account: {
    gap: 10,
  },
  accountNote: {
    fontSize: 13,
    textAlign: "center",
    color: theme.colors.muted,
  },
  sheetBody: {
    gap: 12,
  },
});