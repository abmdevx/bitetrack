import { useLocalSearchParams } from "expo-router";
import { useState } from "react";
import {
  Platform,
  StyleSheet,
  Switch,
  Text,
  View,
} from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";

import {
  KeyboardAwareScrollView,
  KeyboardStickyView,
} from "@/components/common/KeyboardSupport";
import {
  ConfirmDialog,
  DateField,
  EmptyState,
  Header,
  ImagePickerField,
  InputField,
  MealTypeOption,
  PrimaryButton,
  Skeleton,
  TimeField,
} from "@/components";
import { MEAL_TYPES } from "@/config/meals";
import type { ThemeTokens } from "@/config/theme";
import { useToast } from "@/contexts/ToastContext";
import { useGoBack, useMealReminder, useMeals, useTheme } from "@/hooks";
import { Meal, MealType } from "@/types/meal";
import { isFutureDateTime, isISODate, nowTime, todayISO } from "@/utils/date";

const NAME_MAX = 40;
const NOTES_MAX = 200;
const KEYBOARD_INPUT_CLEARANCE = 150;

/**
 * Add / Edit meal (presented as a modal).
 *  - `/meal-form`                      -> add
 *  - `/meal-form?id=...`               -> edit
 *  - `/meal-form?type=Dinner&date=...` -> add with presets (used by the Home plates)
 */
export default function MealFormScreen() {
  const theme = useTheme();
  const styles = createStyles(theme);
  const goBack = useGoBack();
  const params = useLocalSearchParams<{ id?: string; type?: string; date?: string }>();
  const { getMeal, isLoading, error, refresh } = useMeals();

  const existing = params.id ? getMeal(params.id) : undefined;

  if (params.id && isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.content}>
          <Skeleton width={180} height={34} />
          <Skeleton height={170} borderRadius={22} />
          <Skeleton height={54} borderRadius={16} />
        </View>
      </SafeAreaView>
    );
  }

  if (params.id && !existing) {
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

  const presetType = MEAL_TYPES.find((t) => t === params.type);
  const presetDate = params.date && isISODate(params.date) ? params.date : undefined;

  return <MealForm existing={existing} presetType={presetType} presetDate={presetDate} />;
}

type MealFormProps = {
  existing?: Meal;
  presetType?: MealType;
  presetDate?: string;
};

function MealForm({ existing, presetType, presetDate }: MealFormProps) {
  const theme = useTheme();
  const { colors } = theme;
  const styles = createStyles(theme);
  const goBack = useGoBack();
  const insets = useSafeAreaInsets();
  const { addMeal, updateMeal } = useMeals();
  const { showToast } = useToast();
  const isEditing = !!existing;

  // Initial values (also used to detect unsaved changes).
  const [initial] = useState(() => ({
    name: existing?.name ?? "",
    type: (existing?.type ?? presetType ?? null) as MealType | null,
    date: existing?.date ?? presetDate ?? todayISO(),
    time: existing?.time ?? nowTime(),
    imageUri: existing?.imageUri,
    notes: existing?.notes ?? "",
  }));

  const [name, setName] = useState(initial.name);
  const [type, setType] = useState<MealType | null>(initial.type);
  const [date, setDate] = useState(initial.date);
  const [time, setTime] = useState(initial.time);
  const [imageUri, setImageUri] = useState<string | undefined>(initial.imageUri);
  const [notes, setNotes] = useState(initial.notes);
  const {
    initialReminderEnabled,
    reminderEnabled,
    isRequestingPermission,
    requestPermission,
    onReminderChange,
  } = useMealReminder(existing?.id);

  const [errors, setErrors] = useState<{ name?: string; type?: string }>({});
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const [saving, setSaving] = useState(false);
  const canScheduleReminder =
    Platform.OS !== "web" && isFutureDateTime(date, time);

  const isDirty =
    name !== initial.name ||
    type !== initial.type ||
    date !== initial.date ||
    time !== initial.time ||
    imageUri !== initial.imageUri ||
    notes !== initial.notes ||
    reminderEnabled !== initialReminderEnabled;

  const handleClose = () => {
    if (saving) return;
    if (isDirty) setConfirmDiscard(true);
    else goBack();
  };

  const handleSave = async () => {
    if (saving) return;

    const trimmedName = name.trim();
    const nextErrors: { name?: string; type?: string } = {};
    if (!trimmedName) nextErrors.name = "Give your meal a name.";
    if (!type) nextErrors.type = "Pick a category.";

    setErrors(nextErrors);
    if (nextErrors.name || nextErrors.type || !type) return;

    const input = {
      name: trimmedName,
      type,
      date,
      time,
      imageUri,
      notes: notes.trim() || undefined,
    };

    setSaving(true);
    let scheduleReminder =
      reminderEnabled && Platform.OS !== "web" && isFutureDateTime(date, time);
    let reminderWarning: string | undefined;

    if (scheduleReminder) {
      try {
        scheduleReminder = await requestPermission();
        if (!scheduleReminder) {
          reminderWarning =
            "Meal saved without a reminder. Allow notifications in Settings to enable one.";
        }
      } catch (error) {
        console.error("Could not request meal reminder permission.", error);
        scheduleReminder = false;
        reminderWarning = "Meal saved, but notification permission could not be checked.";
      }
    }

    const response = existing
      ? await updateMeal(existing.id, input, scheduleReminder)
      : await addMeal(input, scheduleReminder);

    // On failure, stay on the form so nothing the user typed is lost.
    if (!response.success) {
      setSaving(false);
      showToast(response.message, "info");
      return;
    }

    setSaving(false);
    showToast(
      response.message ??
        reminderWarning ??
        (existing ? "Changes saved" : "Meal added to your diary"),
      response.message || reminderWarning ? "info" : "success",
    );
    goBack();
  };

  return (
    <SafeAreaView style={styles.container} edges={["top", "bottom"]}>
      <View style={styles.headerWrap}>
        <Header
          title={isEditing ? "Edit meal" : "Add meal"}
          showBackButton
          closeIcon
          onBackPress={handleClose}
        />
      </View>

      <KeyboardAwareScrollView
        style={styles.flex}
        bottomOffset={KEYBOARD_INPUT_CLEARANCE}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <ImagePickerField value={imageUri} onChange={setImageUri} />

        <InputField
          label="Meal name"
          placeholder="e.g. Avocado toast"
          value={name}
          onChangeText={(text) => {
            setName(text);
            if (errors.name) setErrors((e) => ({ ...e, name: undefined }));
          }}
          maxLength={NAME_MAX}
          error={errors.name}
        />

        <View style={styles.group}>
          <Text style={styles.label}>Category</Text>
          <View style={styles.types} accessibilityRole="radiogroup">
            {MEAL_TYPES.map((option) => (
              <MealTypeOption
                key={option}
                label={option}
                selected={type === option}
                onPress={() => {
                  setType(option);
                  if (errors.type) setErrors((e) => ({ ...e, type: undefined }));
                }}
              />
            ))}
          </View>
          {!!errors.type && <Text style={styles.error}>{errors.type}</Text>}
        </View>

        <View style={styles.row}>
          <DateField value={date} onChange={setDate} />
          <TimeField value={time} onChange={setTime} />
        </View>

        {canScheduleReminder && (
          <View style={styles.reminderRow}>
            <View style={styles.reminderCopy}>
              <Text style={styles.label}>Remind me</Text>
              <Text style={styles.reminderHint}>
                Get a notification at this meal&apos;s date and time.
              </Text>
            </View>
            <Switch
              accessibilityLabel="Remind me about this meal"
              value={reminderEnabled}
              onValueChange={onReminderChange}
              disabled={saving || isRequestingPermission}
              trackColor={{ false: colors.line, true: colors.sage }}
              thumbColor={reminderEnabled ? colors.sageDark : colors.cream}
            />
          </View>
        )}

        <InputField
          label="Notes (optional)"
          placeholder="Ingredients, portion, how it tasted…"
          value={notes}
          onChangeText={setNotes}
          maxLength={NOTES_MAX}
          multiline
          showCounter
        />
      </KeyboardAwareScrollView>

      <KeyboardStickyView
        style={styles.footerSticky}
        offset={{ opened: insets.bottom }}
      >
        <View style={styles.footer}>
          <PrimaryButton
            title={isEditing ? "Save changes" : "Add meal"}
            icon={isEditing ? "checkmark" : "add"}
            onPress={handleSave}
            loading={saving}
          />
        </View>
      </KeyboardStickyView>

      <ConfirmDialog
        visible={confirmDiscard}
        title="Discard changes?"
        message="You have unsaved changes. If you leave now, they will be lost."
        confirmLabel="Discard"
        cancelLabel="Keep editing"
        destructive
        icon="close-circle-outline"
        onCancel={() => setConfirmDiscard(false)}
        onConfirm={() => {
          setConfirmDiscard(false);
          goBack();
        }}
      />
    </SafeAreaView>
  );
}

const createStyles = (theme: ThemeTokens) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.cream,
  },
  flex: {
    flex: 1,
  },
  headerWrap: {
    paddingHorizontal: 20,
    paddingTop: 16,
    width: "100%",
    maxWidth: 640,
    alignSelf: "center",
  },
  content: {
    padding: 20,
    paddingTop: 4,
    paddingBottom: 24,
    gap: 20,
    width: "100%",
    maxWidth: 640,
    alignSelf: "center",
  },
  footerSticky: {
    width: "100%",
  },
  group: {
    gap: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: "700",
    color: theme.colors.ink,
  },
  types: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  row: {
    flexDirection: "row",
    gap: 12,
  },
  reminderRow: {
    minHeight: 64,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: theme.colors.line,
    backgroundColor: theme.colors.surface,
  },
  reminderCopy: {
    flex: 1,
    gap: 4,
  },
  reminderHint: {
    fontSize: 13,
    lineHeight: 18,
    color: theme.colors.muted,
  },
  error: {
    fontSize: 13,
    color: theme.colors.danger,
    fontWeight: "500",
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 12,
    borderTopWidth: 1,
    borderTopColor: theme.colors.line,
    backgroundColor: theme.colors.cream,
    width: "100%",
    maxWidth: 640,
    alignSelf: "center",
  },
});