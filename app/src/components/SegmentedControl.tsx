import type { LucideIcon } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';
import { useAppTheme } from '../theme/ThemeProvider';
import { radius, space } from '../theme/tokens';
import { AppText } from './AppText';

export type Segment<T extends string> = {
  value: T;
  label: string;
  icon?: LucideIcon;
};

type Props<T extends string> = {
  segments: Segment<T>[];
  value: T;
  onChange: (v: T) => void;
  accessibilityLabel?: string;
};

/** Pil `surface-sunken`; item aktif `inverse` + `on-inverse`. */
export function SegmentedControl<T extends string>({ segments, value, onChange, accessibilityLabel }: Props<T>) {
  const { colors } = useAppTheme();
  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={accessibilityLabel}
      style={[styles.track, { backgroundColor: colors.surfaceSunken }]}
    >
      {segments.map((s) => {
        const on = s.value === value;
        const Icon = s.icon;
        const fg = on ? colors.onInverse : colors.inkMuted;
        return (
          <Pressable
            key={s.value}
            accessibilityRole="radio"
            accessibilityState={{ checked: on }}
            onPress={() => onChange(s.value)}
            style={[styles.item, on && { backgroundColor: colors.inverse }]}
          >
            {Icon && <Icon size={16} strokeWidth={2.25} color={fg} />}
            <AppText variant="bodyStrong" style={[styles.label, { color: fg }]} numberOfLines={1}>
              {s.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: { flexDirection: 'row', borderRadius: radius.pill, padding: space[1], gap: space[1] },
  item: {
    flex: 1,
    minHeight: 40,
    borderRadius: radius.pill,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space[1],
    paddingHorizontal: space[2],
  },
  label: { fontSize: 14 },
});
