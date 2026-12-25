import type { LucideIcon } from 'lucide-react-native';
import { ActivityIndicator, Pressable, StyleSheet, View, type ViewStyle } from 'react-native';
import { useAppTheme } from '../theme/ThemeProvider';
import { radius, space } from '../theme/tokens';
import { AppText } from './AppText';

type Variant = 'primary' | 'dark' | 'secondary' | 'ghost' | 'danger';

type Props = {
  label?: string;
  onPress?: () => void;
  variant?: Variant;
  icon?: LucideIcon;
  disabled?: boolean;
  loading?: boolean;
  block?: boolean;
  accessibilityLabel?: string;
  style?: ViewStyle;
  /** Ganti warna label/ikon, mis. tombol outline di layar yang selalu gelap. */
  textColor?: string;
};

export function Button({
  label,
  onPress,
  variant = 'primary',
  icon: Icon,
  disabled,
  loading,
  block,
  accessibilityLabel,
  style,
  textColor,
}: Props) {
  const { colors } = useAppTheme();
  const inactive = disabled || loading;

  const palette: Record<Variant, { bg: string; fg: string; border: string }> = {
    primary: { bg: colors.primary, fg: colors.onPrimary, border: colors.primary },
    dark: { bg: colors.inverse, fg: colors.onInverse, border: colors.inverse },
    secondary: { bg: colors.surfaceRaised, fg: colors.ink, border: colors.line },
    ghost: { bg: 'transparent', fg: colors.primaryText, border: 'transparent' },
    danger: { bg: 'transparent', fg: colors.danger, border: colors.danger },
  };
  const p = inactive
    ? { bg: colors.surfaceSunken, fg: colors.inkMuted, border: 'transparent' }
    : { ...palette[variant], fg: textColor ?? palette[variant].fg };

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled: !!inactive, busy: !!loading }}
      disabled={inactive}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        { backgroundColor: p.bg, borderColor: p.border, opacity: pressed ? 0.85 : 1 },
        !label && styles.iconOnly,
        block && styles.block,
        style,
      ]}
    >
      <View style={styles.row}>
        {loading ? (
          <ActivityIndicator color={p.fg} />
        ) : (
          Icon && <Icon size={20} color={p.fg} strokeWidth={2} />
        )}
        {label ? (
          <AppText variant="bodyStrong" style={{ color: p.fg }}>
            {label}
          </AppText>
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 52,
    paddingHorizontal: space[6],
    borderRadius: radius.md,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconOnly: { paddingHorizontal: 0, width: 52 },
  block: { alignSelf: 'stretch' },
  row: { flexDirection: 'row', alignItems: 'center', gap: space[2] },
});
