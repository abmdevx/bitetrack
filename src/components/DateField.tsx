import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import BottomSheet from "@/components/common/BottomSheet";
import PickerField from "@/components/PickerField";
import type { ThemeTokens } from "@/config/theme";
import { useTheme } from "@/hooks";
import {
  MONTH_NAMES,
  formatShortDate,
  parseISODate,
  todayISO,
  toISODate,
} from "@/utils/date";

type DateFieldProps = {
  value: string;
  onChange: (isoDate: string) => void;
  label?: string;
};

const WEEKDAY_LABELS = ["S", "M", "T", "W", "T", "F", "S"];

export default function DateField({ value, onChange, label = "Date" }: DateFieldProps) {
  const [open, setOpen] = useState(false);
  const today = todayISO();

  const display = value === today ? `Today, ${formatShortDate(value)}` : formatShortDate(value, true);

  return (
    <>
      <PickerField label={label} value={display} icon="calendar-outline" onPress={() => setOpen(true)} />

      <BottomSheet visible={open} onClose={() => setOpen(false)} title="Choose a date">
        <Calendar
          value={value}
          onSelect={(iso) => {
            onChange(iso);
            setOpen(false);
          }}
        />
      </BottomSheet>
    </>
  );
}

function Calendar({ value, onSelect }: { value: string; onSelect: (iso: string) => void }) {
  const theme = useTheme();
  const { colors } = theme;
  const styles = createStyles(theme);
  const today = todayISO();
  const selected = parseISODate(value);
  const [cursor, setCursor] = useState({ year: selected.getFullYear(), month: selected.getMonth() });

  const now = parseISODate(today);
  const beforeOrAtCurrentMonth =
    cursor.year < now.getFullYear() ||
    (cursor.year === now.getFullYear() && cursor.month <= now.getMonth());

  const firstWeekday = new Date(cursor.year, cursor.month, 1).getDay();
  const daysInMonth = new Date(cursor.year, cursor.month + 1, 0).getDate();
  const cells: (number | null)[] = [
    ...Array.from({ length: firstWeekday }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];
  while (cells.length % 7 !== 0) cells.push(null);

  const shiftMonth = (delta: number) => {
    const d = new Date(cursor.year, cursor.month + delta, 1);
    setCursor({ year: d.getFullYear(), month: d.getMonth() });
  };

  return (
    <View>
      <View style={styles.monthRow}>
        <Pressable
          accessibilityLabel="Previous month"
          onPress={() => shiftMonth(-1)}
          disabled={beforeOrAtCurrentMonth}
          style={[styles.navButton, beforeOrAtCurrentMonth && { opacity: 0.35 }]}
          hitSlop={8}
        >
          <Ionicons name="chevron-back" size={20} color={colors.sageDeep} />
        </Pressable>

        <Text style={styles.monthTitle}>
          {MONTH_NAMES[cursor.month]} {cursor.year}
        </Text>

        <Pressable
          accessibilityLabel="Next month"
          onPress={() => shiftMonth(1)}
          style={styles.navButton}
          hitSlop={8}
        >
          <Ionicons name="chevron-forward" size={20} color={colors.sageDeep} />
        </Pressable>
      </View>

      <View style={styles.weekRow}>
        {WEEKDAY_LABELS.map((d, i) => (
          <Text key={i} style={styles.weekday}>
            {d}
          </Text>
        ))}
      </View>

      <View style={styles.grid}>
        {cells.map((day, i) => {
          if (day === null) return <View key={i} style={styles.cell} />;

          const iso = toISODate(new Date(cursor.year, cursor.month, day, 12));
          const isSelected = iso === value;
          const isToday = iso === today;
          const isPast = iso < today;

          return (
            <View key={i} style={styles.cell}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={formatShortDate(iso, true)}
                accessibilityState={{ selected: isSelected, disabled: isPast }}
                disabled={isPast}
                onPress={() => onSelect(iso)}
                style={[
                  styles.day,
                  isToday && !isSelected && styles.dayToday,
                  isSelected && styles.daySelected,
                ]}
              >
                <Text
                  style={[
                    styles.dayText,
                    isPast && { color: colors.muted },
                    isSelected && { color: colors.cream },
                  ]}
                >
                  {day}
                </Text>
              </Pressable>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const createStyles = (theme: ThemeTokens) => StyleSheet.create({
  monthRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  monthTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: theme.colors.ink,
  },
  navButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.line,
    alignItems: "center",
    justifyContent: "center",
  },
  weekRow: {
    flexDirection: "row",
    marginBottom: 4,
  },
  weekday: {
    width: `${100 / 7}%`,
    textAlign: "center",
    fontSize: 12,
    fontWeight: "700",
    color: theme.colors.muted,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  cell: {
    width: `${100 / 7}%`,
    alignItems: "center",
    paddingVertical: 3,
  },
  day: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  dayToday: {
    borderWidth: 1.5,
    borderColor: theme.colors.orange,
  },
  daySelected: {
    backgroundColor: theme.colors.sageDark,
  },
  dayText: {
    fontSize: 15,
    fontWeight: "600",
    color: theme.colors.ink,
  },
});
