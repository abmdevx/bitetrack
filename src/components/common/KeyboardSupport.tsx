import type { PropsWithChildren } from "react";
import {
  ScrollView,
  View,
  type ScrollViewProps,
  type ViewProps,
} from "react-native";

type KeyboardAwareScrollViewProps = ScrollViewProps & {
  bottomOffset?: number;
  extraKeyboardSpace?: number;
  mode?: "insets" | "layout";
  disableScrollOnKeyboardHide?: boolean;
};

type KeyboardStickyViewProps = ViewProps & {
  enabled?: boolean;
  offset?: { closed?: number; opened?: number };
};

export function KeyboardProvider({ children }: PropsWithChildren) {
  return <>{children}</>;
}

export function KeyboardAwareScrollView({
  bottomOffset,
  extraKeyboardSpace,
  mode,
  disableScrollOnKeyboardHide,
  ...props
}: KeyboardAwareScrollViewProps) {
  void bottomOffset;
  void extraKeyboardSpace;
  void mode;
  void disableScrollOnKeyboardHide;
  return <ScrollView {...props} />;
}

export function KeyboardStickyView({
  enabled,
  offset,
  ...props
}: KeyboardStickyViewProps) {
  void enabled;
  void offset;
  return <View {...props} />;
}
