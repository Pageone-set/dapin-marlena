import { ImagePlus, X } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import {
  AccessibilityInfo,
  Alert,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { rupiah, todayISO } from '../data/format';
import { deleteProof, pickProof, proofUri } from '../data/proofs';
import { useAppTheme } from '../theme/ThemeProvider';
import { radius, shadow, space, TOUCH } from '../theme/tokens';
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
  onSave: (p: { amount: number; date: string; note?: string; proof?: string }) => void;
};

export function PaymentSheet({ visible, remaining, tint, minDate, installment, onClose, onSave }: Props) {
  const { colors } = useAppTheme();
  const insets = useSafeAreaInsets();
  const initial = installment ? Math.min(installment, remaining) : remaining;
  const [amount, setAmount] = useState(initial);
  const [date, setDate] = useState(todayISO());
  const [note, setNote] = useState('');
  const [proof, setProof] = useState<string | undefined>();
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    if (visible) {
      setAmount(initial);
      setDate(todayISO());
      setNote('');
      setProof(undefined);
    }
  }, [visible, initial]);

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduceMotion);
  }, []);

  const attach = async () => {
    try {
      const name = await pickProof();
      if (!name) return;
      deleteProof(proof);
      setProof(name);
    } catch {
      Alert.alert('Foto tidak bisa dibuka', 'Coba pilih gambar lain dari galeri.');
    }
  };

  const removeProof = () => {
    deleteProof(proof);
    setProof(undefined);
  };

  /** Tutup tanpa simpan: foto yang sudah disalin tidak boleh tertinggal. */
  const close = () => {
    deleteProof(proof);
    setProof(undefined);
    onClose();
  };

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
    <Modal visible={visible} transparent animationType={reduceMotion ? 'none' : 'slide'} onRequestClose={close} statusBarTranslucent>
      <Pressable accessibilityLabel="Tutup" style={[StyleSheet.absoluteFill, { backgroundColor: colors.scrim }]} onPress={close} />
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
          {proof ? (
            <View style={[styles.proof, { backgroundColor: colors.surfaceSunken }]}>
              <Image source={{ uri: proofUri(proof) }} style={[styles.thumb, { backgroundColor: colors.line }]} accessibilityIgnoresInvertColors />
              <View style={styles.flex}>
                <AppText variant="bodyStrong">Bukti terlampir</AppText>
                <Pressable accessibilityRole="button" onPress={attach} hitSlop={space[2]}>
                  <AppText variant="caption" color="primaryText">
                    Ganti foto
                  </AppText>
                </Pressable>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Hapus foto bukti"
                onPress={removeProof}
                style={styles.iconBtn}
              >
                <X size={20} color={colors.inkMuted} />
              </Pressable>
            </View>
          ) : (
            <Pressable
              accessibilityRole="button"
              accessibilityHint="Pilih screenshot transfer dari galeri"
              onPress={attach}
              style={[styles.proof, styles.attach, { borderColor: colors.lineStrong }]}
            >
              <ImagePlus size={20} color={colors.ink} />
              <View style={styles.flex}>
                <AppText variant="bodyStrong">Lampirkan bukti (opsional)</AppText>
                <AppText variant="caption" color="inkMuted">
                  Screenshot transfer dari WhatsApp atau galeri
                </AppText>
              </View>
            </Pressable>
          )}
          <Button
            label="Simpan pembayaran"
            block
            disabled={!!error}
            onPress={() => onSave({ amount, date, note: note.trim() || undefined, proof })}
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
  flex: { flex: 1, minWidth: 0 },
  proof: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
    minHeight: TOUCH,
    padding: space[2],
    borderRadius: radius.md,
  },
  attach: { borderWidth: 1.5, borderStyle: 'dashed', paddingHorizontal: space[4] },
  thumb: { width: TOUCH, height: TOUCH, borderRadius: radius.sm },
  iconBtn: { width: TOUCH, height: TOUCH, alignItems: 'center', justifyContent: 'center' },
  grabber: { width: 36, height: 4, borderRadius: radius.pill, alignSelf: 'center' },
  chips: { flexDirection: 'row', gap: space[2], marginTop: -space[2] },
  chip: { minHeight: 36, paddingHorizontal: space[3], borderRadius: radius.sm, justifyContent: 'center' },
});
