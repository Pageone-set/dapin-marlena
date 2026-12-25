import { useEffect, useState } from 'react';
import {
  AccessibilityInfo,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { rupiah, todayISO } from '../data/format';
import { useAppTheme } from '../theme/ThemeProvider';
import { radius, shadow, space } from '../theme/tokens';
import { AppText } from './AppText';
import { Button } from './Button';
import { DateField } from './DateField';
import { MoneyField, TextField } from './TextField';

type Props = {
  visible: boolean;
  remaining: number;
  tint: 'lent' | 'borrowed';
  minDate: string;
  /** Nominal satu cicilan bila pinjaman dicicil; jadi nilai awal dan chip cepat. */
  installment?: number;
  onClose: () => void;
  onSave: (p: { amount: number; date: string; note?: string }) => void;
};

export function PaymentSheet({ visible, remaining, tint, minDate, installment, onClose, onSave }: Props) {
  const { colors } = useAppTheme();
  const insets = useSafeAreaInsets();
  const initial = installment ? Math.min(installment, remaining) : remaining;
  const [amount, setAmount] = useState(initial);
  const [date, setDate] = useState(todayISO());
  const [note, setNote] = useState('');
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    if (visible) {
      setAmount(initial);
      setDate(todayISO());
      setNote('');
    }
  }, [visible, initial]);

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduceMotion);
  }, []);

  const error =
    amount <= 0 ? 'Isi nominal lebih dari Rp 0' : amount > remaining ? `Melebihi sisa ${rupiah(remaining)}` : undefined;

  const quick = (
    installment
      ? [
          { label: '1 cicilan', v: installment },
          { label: '2 cicilan', v: installment * 2 },
          { label: 'Lunasi', v: remaining },
        ]
      : [
          { label: '25%', v: Math.round(remaining * 0.25) },
          { label: '50%', v: Math.round(remaining * 0.5) },
          { label: 'Lunasi', v: remaining },
        ]
  ).filter((q) => q.v > 0 && (q.label === 'Lunasi' || q.v < remaining));

  return (
    <Modal visible={visible} transparent animationType={reduceMotion ? 'none' : 'slide'} onRequestClose={onClose} statusBarTranslucent>
      <Pressable accessibilityLabel="Tutup" style={[StyleSheet.absoluteFill, { backgroundColor: colors.scrim }]} onPress={onClose} />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.end} pointerEvents="box-none">
        <View
          accessibilityViewIsModal
          style={[styles.sheet, shadow[2], { backgroundColor: colors.surfaceRaised, paddingBottom: space[5] + insets.bottom }]}
        >
          <View style={[styles.grabber, { backgroundColor: colors.lineStrong }]} />
          <AppText variant="title" accessibilityRole="header">
            Catat pembayaran
          </AppText>
          <MoneyField
            label="Nominal dibayar"
            value={amount}
            onChange={setAmount}
            tint={tint}
            autoFocus
            error={error}
            help={`Sisa ${rupiah(remaining)}`}
          />
          <View style={styles.chips}>
            {quick.map((q) => (
              <Pressable
                key={q.label}
                accessibilityRole="button"
                accessibilityLabel={`${q.label}, ${rupiah(q.v)}`}
                onPress={() => setAmount(q.v)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: q.label === 'Lunasi' ? colors.successSoft : colors.surfaceSunken,
                  },
                ]}
              >
                <AppText variant="caption" style={{ color: q.label === 'Lunasi' ? colors.success : colors.ink }}>
                  {q.label}
                </AppText>
              </Pressable>
            ))}
          </View>
          <DateField label="Tanggal" value={date} onChange={(d) => d && setDate(d)} minimumDate={minDate} />
          <TextField label="Catatan (opsional)" value={note} onChangeText={setNote} placeholder="Mis. transfer BCA" />
          <Button
            label="Simpan pembayaran"
            block
            disabled={!!error}
            onPress={() => onSave({ amount, date, note: note.trim() || undefined })}
          />
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  end: { flex: 1, justifyContent: 'flex-end' },
  sheet: {
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    paddingHorizontal: space[4],
    paddingTop: space[3],
    gap: space[4],
  },
  grabber: { width: 36, height: 4, borderRadius: radius.pill, alignSelf: 'center' },
  chips: { flexDirection: 'row', gap: space[2], marginTop: -space[2] },
  chip: { minHeight: 36, paddingHorizontal: space[3], borderRadius: radius.sm, justifyContent: 'center' },
});
