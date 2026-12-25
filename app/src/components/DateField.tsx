import DateTimePicker, { type DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { CalendarClock, X } from 'lucide-react-native';
import { useState } from 'react';
import { Platform, Pressable, StyleSheet } from 'react-native';
import { formatDate, isoToDate, todayISO } from '../data/format';
import { useAppTheme } from '../theme/ThemeProvider';
import { radius, space, TOUCH } from '../theme/tokens';
import { AppText } from './AppText';
import { Field, useFieldBox } from './TextField';

type Props = {
  label: string;
  value?: string;
  onChange: (iso: string | undefined) => void;
  placeholder?: string;
  optional?: boolean;
  error?: string;
  help?: string;
  minimumDate?: string;
};

export function DateField({ label, value, onChange, placeholder = 'Pilih tanggal', optional, error, help, minimumDate }: Props) {
  const { colors } = useAppTheme();
  const [open, setOpen] = useState(false);
  const box = useFieldBox(open, error);

  const onPick = (e: DateTimePickerEvent, d?: Date) => {
    if (Platform.OS === 'android') setOpen(false);
    if (e.type === 'set' && d) onChange(todayISO(d));
  };

  return (
    <Field label={label} error={error} help={help}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${value ? formatDate(value) : 'belum diisi'}`}
        onPress={() => setOpen(true)}
        style={[styles.box, box]}
      >
        <CalendarClock size={20} color={colors.inkMuted} />
        <AppText variant="body" color={value ? 'ink' : 'inkMuted'} style={styles.flex}>
          {value ? formatDate(value) : placeholder}
        </AppText>
        {optional && value ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Kosongkan ${label}`}
            hitSlop={12}
            onPress={() => onChange(undefined)}
          >
            <X size={18} color={colors.inkMuted} />
          </Pressable>
        ) : null}
      </Pressable>
      {open && (
        <DateTimePicker
          value={value ? isoToDate(value) : new Date()}
          mode="date"
          display={Platform.OS === 'ios' ? 'inline' : 'default'}
          minimumDate={minimumDate ? isoToDate(minimumDate) : undefined}
          onChange={onPick}
        />
      )}
      {open && Platform.OS === 'ios' ? (
        <Pressable onPress={() => setOpen(false)} style={styles.done} accessibilityRole="button">
          <AppText variant="bodyStrong" color="primaryText">
            Selesai
          </AppText>
        </Pressable>
      ) : null}
    </Field>
  );
}

const styles = StyleSheet.create({
  box: {
    minHeight: TOUCH,
    borderRadius: radius.md,
    paddingHorizontal: space[4],
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
  },
  flex: { flex: 1 },
  done: { alignSelf: 'flex-end', minHeight: TOUCH, justifyContent: 'center', paddingHorizontal: space[2] },
});
