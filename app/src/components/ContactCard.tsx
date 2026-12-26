import { router } from 'expo-router';
import { IdCard, MessageCircle, Pencil, Phone } from 'lucide-react-native';
import { Alert, Image, Linking, Pressable, StyleSheet, View } from 'react-native';
import { formatIdNumber, formatPhone, ID_LABEL, waNumber } from '../data/format';
import { proofUri } from '../data/proofs';
import type { ContactInfo } from '../data/types';
import { useAppTheme } from '../theme/ThemeProvider';
import { radius, space, TOUCH } from '../theme/tokens';
import { AppText } from './AppText';
import { Card } from './Card';

export function openContactEdit(name: string) {
  router.push({ pathname: '/contact/[name]', params: { name } });
}

async function open(url: string) {
  try {
    await Linking.openURL(url);
  } catch {
    Alert.alert('Tidak bisa dibuka', 'Pastikan aplikasi telepon atau WhatsApp terpasang.');
  }
}

export function callPhone(phone: string) {
  return open(`tel:${phone.replace(/[^\d+]/g, '')}`);
}

export function openWhatsApp(phone: string, text?: string) {
  return open(`https://wa.me/${waNumber(phone)}${text ? `?text=${encodeURIComponent(text)}` : ''}`);
}

/** Kartu nomor telepon dan identitas peminjam di Detail. */
export function ContactCard({ name, info, onViewId }: { name: string; info?: ContactInfo; onViewId?: () => void }) {
  const { colors } = useAppTheme();
  const phones = info?.phones ?? [];
  const hasId = !!(info?.idType || info?.idNumber || info?.idPhoto);
  return (
    <Card style={styles.card}>
      <View style={styles.head}>
        <AppText variant="subtitle" accessibilityRole="header" style={styles.flex}>
          Kontak
        </AppText>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={phones.length || hasId ? 'Ubah data kontak' : 'Lengkapi data kontak'}
          onPress={() => openContactEdit(name)}
          style={styles.link}
        >
          <Pencil size={16} color={colors.primaryText} />
          <AppText variant="bodyStrong" color="primaryText">
            {phones.length || hasId ? 'Ubah' : 'Lengkapi'}
          </AppText>
        </Pressable>
      </View>

      {phones.length === 0 && !hasId ? (
        <AppText variant="caption" color="inkMuted">
          Belum ada nomor telepon atau dokumen identitas.
        </AppText>
      ) : null}

      {phones.map((p) => (
        <View key={p} style={[styles.row, { borderTopColor: colors.line }]}>
          <Phone size={20} color={colors.inkMuted} />
          <AppText variant="body" style={[styles.flex, styles.tnum]} selectable>
            {formatPhone(p)}
          </AppText>
          <Pressable accessibilityRole="button" accessibilityLabel={`Telepon ${formatPhone(p)}`} onPress={() => callPhone(p)} style={[styles.action, { backgroundColor: colors.surfaceSunken }]}>
            <Phone size={20} color={colors.ink} />
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel={`WhatsApp ${formatPhone(p)}`} onPress={() => openWhatsApp(p)} style={[styles.action, { backgroundColor: colors.surfaceSunken }]}>
            <MessageCircle size={20} color={colors.ink} />
          </Pressable>
        </View>
      ))}

      {hasId && (
        <Pressable
          accessibilityRole={info?.idPhoto ? 'button' : 'text'}
          accessibilityLabel={`${info?.idType ? ID_LABEL[info.idType] : 'Identitas'} ${info?.idNumber ?? ''}${info?.idPhoto ? ', ketuk untuk melihat foto' : ''}`}
          disabled={!info?.idPhoto}
          onPress={onViewId}
          style={[styles.row, { borderTopColor: colors.line }]}
        >
          <IdCard size={20} color={colors.inkMuted} />
          <View style={styles.flex}>
            <AppText variant="body">{info?.idType ? ID_LABEL[info.idType] : 'Identitas'}</AppText>
            {info?.idNumber ? (
              <AppText variant="caption" color="inkMuted" style={styles.tnum} selectable>
                {formatIdNumber(info.idNumber)}
              </AppText>
            ) : null}
          </View>
          {info?.idPhoto ? (
            <Image source={{ uri: proofUri(info.idPhoto) }} style={[styles.thumb, { backgroundColor: colors.surfaceSunken }]} />
          ) : null}
        </Pressable>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: space[2] },
  flex: { flex: 1, minWidth: 0 },
  head: { flexDirection: 'row', alignItems: 'center', gap: space[2] },
  link: { flexDirection: 'row', alignItems: 'center', gap: space[1], minHeight: TOUCH, paddingLeft: space[3] },
  row: { flexDirection: 'row', alignItems: 'center', gap: space[3], minHeight: TOUCH + space[2], borderTopWidth: StyleSheet.hairlineWidth },
  action: { width: TOUCH, height: TOUCH, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  thumb: { width: TOUCH, height: space[8], borderRadius: radius.sm },
  tnum: { fontVariant: ['tabular-nums'] },
});
