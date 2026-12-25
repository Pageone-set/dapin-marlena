import type { LucideIcon } from 'lucide-react-native';
import { useState, type ReactNode } from 'react';
import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';
import { groupThousands, parseRupiah } from '../data/format';
import { useAppTheme } from '../theme/ThemeProvider';
import { radius, space, type, TOUCH } from '../theme/tokens';
import { AppText } from './AppText';

type FieldProps = {
  label: string;
  help?: string;
  error?: string;
  children: ReactNode;
};

/** Pembungkus label + helper/error, dipakai juga oleh DateField. */
export function Field({ label, help, error, children }: FieldProps) {
  return (
    <View style={styles.field}>
      <AppText variant="caption" style={styles.label}>
        {label}
      </AppText>
      {children}
      {error ? (
        <AppText variant="caption" color="danger" accessibilityLiveRegion="polite">
          {error}
        </AppText>
      ) : help ? (
        <AppText variant="caption" color="inkMuted">
          {help}
        </AppText>
      ) : null}
    </View>
  );
}

export function useFieldBox(focused: boolean, error?: string) {
  const { colors } = useAppTheme();
  return {
    backgroundColor: colors.surfaceRaised,
    borderColor: error ? colors.danger : focused ? colors.ink : colors.lineStrong,
    borderWidth: error || focused ? 2 : 1,
  };
}

type Props = Omit<TextInputProps, 'style'> & {
  label: string;
  help?: string;
  error?: string;
  icon?: LucideIcon;
};

export function TextField({ label, help, error, icon: Icon, multiline, ...rest }: Props) {
  const { colors } = useAppTheme();
  const [focused, setFocused] = useState(false);
  const box = useFieldBox(focused, error);
  return (
    <Field label={label} help={help} error={error}>
      <View style={[styles.box, box, multiline && styles.multi]}>
        {Icon && <Icon size={20} color={colors.inkMuted} />}
        <TextInput
          {...rest}
          accessibilityLabel={label}
          multiline={multiline}
          placeholderTextColor={colors.inkMuted}
          onFocus={(e) => {
            setFocused(true);
            rest.onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            rest.onBlur?.(e);
          }}
          style={[type.body, styles.input, { color: colors.ink }, multiline && styles.multiInput]}
        />
      </View>
    </Field>
  );
}

type MoneyProps = {
  label: string;
  value: number;
  onChange: (n: number) => void;
  help?: string;
  error?: string;
  autoFocus?: boolean;
  tint?: 'lent' | 'borrowed';
};

/** Input nominal: keypad angka, format titik ribuan saat mengetik. */
export function MoneyField({ label, value, onChange, help, error, autoFocus, tint = 'lent' }: MoneyProps) {
  const { colors } = useAppTheme();
  const [focused, setFocused] = useState(!!autoFocus);
  const box = useFieldBox(focused, error);
  return (
    <Field label={label} help={help} error={error}>
      <View style={[styles.box, box, styles.money]}>
        <AppText variant="bodyStrong" color="inkMuted">
          Rp
        </AppText>
        <TextInput
          accessibilityLabel={label}
          autoFocus={autoFocus}
          keyboardType="number-pad"
          inputMode="numeric"
          value={value ? groupThousands(value) : ''}
          onChangeText={(t) => onChange(Math.min(parseRupiah(t), 999_999_999_999))}
          placeholder="0"
          placeholderTextColor={colors.inkMuted}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={[type.amountLg, styles.input, { color: colors[tint] }]}
        />
      </View>
    </Field>
  );
}

const styles = StyleSheet.create({
  field: { gap: space[1] },
  label: { fontFamily: type.bodyStrong.fontFamily },
  box: {
    minHeight: TOUCH,
    borderRadius: radius.md,
    paddingHorizontal: space[4],
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
  },
  input: { flex: 1, paddingVertical: space[3] },
  multi: { alignItems: 'flex-start', minHeight: 88 },
  multiInput: { textAlignVertical: 'top', minHeight: 64 },
  money: { minHeight: 64 },
});
