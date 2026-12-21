import { ComponentRef, useEffect, useRef, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import BottomSheet from "@/components/common/BottomSheet";
import PickerField from "@/components/PickerField";
import PrimaryButton from "@/components/PrimaryButton";
import { radius, type ThemeTokens } from "@/config/theme";
import { useTheme } from "@/hooks";
import { formatTime, nowTime, pad } from "@/utils/date";

type TimeFieldProps = {
  /** 24h `HH:mm` */
  value: string;
  onChange: (time: string) => void;
  label?: string;
};

export default function TimeField({ value, onChange, label = "Time" }: TimeFieldProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <PickerField label={label} value={formatTime(value)} icon="time-outline" onPress={() => setOpen(true)} />

      <BottomSheet visible={open} onClose={() => setOpen(false)} title="Choose a time">
        <TimeWheel
          value={value}
          onConfirm={(time) => {
            onChange(time);
            setOpen(false);
          }}
        />
      </BottomSheet>
    </>
  );
}

const ITEM_HEIGHT = 46;
const HOURS = Array.from({ length: 12 }, (_, i) => ({ label: String(i + 1), value: i + 1 }));
const MINUTES = Array.from({ length: 60 }, (_, i) => ({ label: pad(i), value: i }));
const PERIODS = [
  { label: "AM", value: 0 },
  { label: "PM", value: 1 },
];

function split(time24: string) {
  const [h, m] = time24.split(":").map(Number);
  return { hour: h % 12 === 0 ? 12 : h % 12, minute: m, period: h >= 12 ? 1 : 0 };
}

function TimeWheel({ value, onConfirm }: { value: string; onConfirm: (time: string) => void }) {
  const theme = useTheme();
  const styles = createStyles(theme);
  const initial = split(value);
  const [hour, setHour] = useState(initial.hour);
  const [minute, setMinute] = useState(initial.minute);
  const [period, setPeriod] = useState(initial.period);

  const to24 = () => `${pad((hour % 12) + period * 12)}:${pad(minute)}`;

  const setToNow = () => {
    const now = split(nowTime());
    setHour(now.hour);
    setMinute(now.minute);
    setPeriod(now.period);
  };

  return (
    <View>
      <View style={styles.columns}>
        <Column items={HOURS} selected={hour} onSelect={setHour} />
        <Text style={styles.colon}>:</Text>
        <Column items={MINUTES} selected={minute} onSelect={setMinute} />
        <Column items={PERIODS} selected={period} onSelect={setPeriod} narrow />
      </View>

      <View style={styles.actions}>
        <PrimaryButton title="Now" variant="secondary" onPress={setToNow} style={styles.nowButton} />
        <PrimaryButton title="Set time" onPress={() => onConfirm(to24())} style={styles.setButton} />
      </View>
    </View>
  );
}

type ColumnProps = {
  items: { label: string; value: number }[];
  selected: number;
  onSelect: (value: number) => void;
  narrow?: boolean;
};

function Column({ items, selected, onSelect, narrow }: ColumnProps) {
  const theme = useTheme();
  const styles = createStyles(theme);
  const ref = useRef<ComponentRef<typeof ScrollView>>(null);
  const scrollTo = (animated: boolean) => {
    const index = Math.max(0, items.findIndex((i) => i.value === selected));
    ref.current?.scrollTo({ y: Math.max(0, index * ITEM_HEIGHT - ITEM_HEIGHT * 2), animated });
  };

  // Keep the selected item in view when "Now" changes the value.
  useEffect(() => {
    scrollTo(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected]);

  return (
    <ScrollView
      ref={ref}
      style={[styles.column, narrow && styles.columnNarrow]}
      showsVerticalScrollIndicator={false}
      onLayout={() => scrollTo(false)}
    >
      {items.map((item) => {
        const active = item.value === selected;
        return (
          <Pressable
            key={item.value}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            onPress={() => onSelect(item.value)}
            style={[styles.item, active && styles.itemActive]}
          >
            <Text style={[styles.itemText, active && styles.itemTextActive]}>{item.label}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const createStyles = (theme: ThemeTokens) => StyleSheet.create({
  columns: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    height: ITEM_HEIGHT * 5,
  },
  colon: {
    fontSize: 24,
    fontWeight: "700",
    color: theme.colors.muted,
  },
  column: {
    flex: 1,
    maxWidth: 110,
  },
  columnNarrow: {
    maxWidth: 84,
    marginLeft: 8,
  },
  item: {
    height: ITEM_HEIGHT,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.md,
  },
  itemActive: {
    backgroundColor: theme.colors.sageDark,
  },
  itemText: {
    fontSize: 20,
    fontWeight: "600",
    color: theme.colors.inkSoft,
  },
  itemTextActive: {
    color: theme.colors.cream,
  },
  actions: {
    flexDirection: "row",
    gap: 10,
    marginTop: 20,
  },
  nowButton: {
    flex: 1,
  },
  setButton: {
    flex: 2,
  },
});
