import { ImagePlus, Trash2, X } from 'lucide-react-native';
import { Image, Modal, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { proofUri } from '../data/proofs';
import { useAppTheme } from '../theme/ThemeProvider';
import { space, TOUCH } from '../theme/tokens';
import { AppText } from './AppText';
import { Button } from './Button';

type Props = {
  /** Nama file gambar di folder proofs/; null = tertutup. */
  image: string | null | undefined;
  title: string;
  subtitle?: string;
  onClose: () => void;
  onReplace?: () => void;
  onRemove?: () => void;
};

/** Layar penuh untuk melihat foto bukti pembayaran atau dokumen identitas. */
export function ProofViewer({ image, title, subtitle, onClose, onReplace, onRemove }: Props) {
  const { colors } = useAppTheme();
  const insets = useSafeAreaInsets();
  const proof = image;
  return (
    <Modal visible={!!proof} animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <View style={[styles.root, { backgroundColor: colors.surface, paddingTop: insets.top }]}>
        <View style={styles.head}>
          <View style={styles.flex}>
            <AppText variant="subtitle" accessibilityRole="header">
              {title}
            </AppText>
            {subtitle ? (
              <AppText variant="caption" color="inkMuted">
                {subtitle}
              </AppText>
            ) : null}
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
            accessibilityLabel={title}
            accessibilityIgnoresInvertColors
          />
        )}
        <View style={[styles.actions, { paddingBottom: space[4] + insets.bottom }]}>
          {onRemove && <Button variant="secondary" icon={Trash2} label="Hapus" onPress={onRemove} style={styles.flex} />}
          {onReplace && <Button variant="secondary" icon={ImagePlus} label="Ganti foto" onPress={onReplace} style={styles.flex} />}
          {!onRemove && !onReplace && <Button variant="secondary" label="Tutup" onPress={onClose} style={styles.flex} />}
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
