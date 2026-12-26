import { ImagePlus, Trash2, X } from 'lucide-react-native';
import { Image, Modal, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { formatDate, rupiah } from '../data/format';
import { proofUri } from '../data/proofs';
import type { Payment } from '../data/types';
import { useAppTheme } from '../theme/ThemeProvider';
import { space, TOUCH } from '../theme/tokens';
import { AppText } from './AppText';
import { Button } from './Button';

type Props = {
  payment: Payment | null;
  onClose: () => void;
  onReplace: () => void;
  onRemove: () => void;
};

/** Layar penuh untuk melihat foto bukti pembayaran. */
export function ProofViewer({ payment, onClose, onReplace, onRemove }: Props) {
  const { colors } = useAppTheme();
  const insets = useSafeAreaInsets();
  const proof = payment?.proof;
  return (
    <Modal visible={!!proof} animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <View style={[styles.root, { backgroundColor: colors.surface, paddingTop: insets.top }]}>
        <View style={styles.head}>
          <View style={styles.flex}>
            <AppText variant="subtitle" accessibilityRole="header">
              Bukti pembayaran
            </AppText>
            {payment && (
              <AppText variant="caption" color="inkMuted">
                {rupiah(payment.amount)} · {formatDate(payment.date)}
              </AppText>
            )}
          </View>
          <Pressable accessibilityRole="button" accessibilityLabel="Tutup" onPress={onClose} style={styles.iconBtn}>
            <X size={24} color={colors.ink} />
          </Pressable>
        </View>
        {proof && (
          <Image
            source={{ uri: proofUri(proof) }}
            style={[styles.image, { backgroundColor: colors.surfaceSunken }]}
            resizeMode="contain"
            accessibilityLabel="Foto bukti pembayaran"
            accessibilityIgnoresInvertColors
          />
        )}
        <View style={[styles.actions, { paddingBottom: space[4] + insets.bottom }]}>
          <Button variant="secondary" icon={Trash2} label="Hapus bukti" onPress={onRemove} style={styles.flex} />
          <Button variant="secondary" icon={ImagePlus} label="Ganti foto" onPress={onReplace} style={styles.flex} />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  flex: { flex: 1, minWidth: 0 },
  head: { flexDirection: 'row', alignItems: 'center', gap: space[2], paddingLeft: space[4], paddingRight: space[2], minHeight: TOUCH + space[4] },
  iconBtn: { width: TOUCH, height: TOUCH, alignItems: 'center', justifyContent: 'center' },
  image: { flex: 1, marginHorizontal: space[4] },
  actions: { flexDirection: 'row', gap: space[3], paddingHorizontal: space[4], paddingTop: space[4] },
});
