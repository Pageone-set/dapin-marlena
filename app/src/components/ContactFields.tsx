import { IdCard, ImagePlus, Phone, Plus, X } from 'lucide-react-native';
import { useState } from 'react';
import { Alert, Image, Pressable, StyleSheet, View } from 'react-native';
import { MAX_PHONES, type ContactDraft, type DraftErrors } from '../data/contacts';
import { ID_LABEL } from '../data/format';
import { deleteProof, pickProof, proofUri } from '../data/proofs';
import type { IdType } from '../data/types';
import { useAppTheme } from '../theme/ThemeProvider';
import { radius, space, TOUCH } from '../theme/tokens';
import { AppText } from './AppText';
import { TextField } from './TextField';

type Props = {
  value: ContactDraft;
  onChange: (d: ContactDraft) => void;
  errors?: DraftErrors;
  /** Foto identitas yang sudah tersimpan sebelum form dibuka; tidak dihapus saat diganti di form. */
  savedPhoto?: string;
};

const ID_TYPES: IdType[] = ['ktp', 'sim', 'passport', 'other'];

/** Daftar nomor telepon (bisa lebih dari satu) dan dokumen identitas peminjam. */
export function PhoneFields({ value, onChange, errors }: Props) {
  const { colors } = useAppTheme();
  const set = (i: number, v: string) => onChange({ ...value, phones: value.phones.map((p, j) => (j === i ? v : p)) });
  const remove = (i: number) => {
    const phones = value.phones.filter((_, j) => j !== i);
    onChange({ ...value, phones: phones.length ? phones : [''] });
  };
  return (
    <View style={styles.group}>
      {value.phones.map((p, i) => (
        <View key={i} style={styles.phoneRow}>
          <View style={styles.flex}>
            <TextField
              label={i === 0 ? 'Nomor telepon (opsional)' : `Nomor telepon ${i + 1}`}
              icon={Phone}
              value={p}
              onChangeText={(v) => set(i, v)}
              placeholder="0812 3456 7890"
              keyboardType="phone-pad"
              autoComplete="tel"
              textContentType="telephoneNumber"
              error={errors?.phones[i]}
            />
          </View>
          {(value.phones.length > 1 || p.length > 0) && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Hapus nomor telepon ${i + 1}`}
              onPress={() => remove(i)}
              style={styles.iconBtn}
            >
              <X size={20} color={colors.inkMuted} />
            </Pressable>
          )}
        </View>
      ))}
      {value.phones.length < MAX_PHONES && (
        <Pressable
          accessibilityRole="button"
          onPress={() => onChange({ ...value, phones: [...value.phones, ''] })}
          style={styles.addRow}
        >
          <Plus size={20} color={colors.primaryText} />
          <AppText variant="bodyStrong" color="primaryText">
            Tambah nomor
          </AppText>
        </Pressable>
      )}
    </View>
  );
}

export function IdentityFields({ value, onChange, errors, savedPhoto }: Props) {
  const { colors } = useAppTheme();
  const [busy, setBusy] = useState(false);

  /** Foto yang baru dipilih di form ini boleh langsung dihapus; yang tersimpan dihapus saat disimpan. */
  const dropUnsaved = (name: string | undefined) => {
    if (name && name !== savedPhoto) deleteProof(name);
  };

  const pick = async () => {
    setBusy(true);
    try {
      const name = await pickProof();
      if (!name) return;
      dropUnsaved(value.idPhoto);
      onChange({ ...value, idPhoto: name });
    } catch {
      Alert.alert('Foto tidak bisa dibuka', 'Coba pilih gambar lain dari galeri.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={styles.group}>
      <View>
        <AppText variant="caption" style={styles.label}>
          Jenis dokumen
        </AppText>
        <View style={styles.chips} accessibilityRole="radiogroup">
          {ID_TYPES.map((t) => {
            const on = value.idType === t;
            return (
              <Pressable
                key={t}
                accessibilityRole="radio"
                accessibilityState={{ checked: on }}
                onPress={() => onChange({ ...value, idType: on ? undefined : t })}
                style={[
                  styles.chip,
                  on
                    ? { backgroundColor: colors.inverse, borderColor: colors.inverse }
                    : { backgroundColor: colors.surfaceRaised, borderColor: colors.line },
                ]}
              >
                <AppText variant="bodyStrong" style={{ color: on ? colors.onInverse : colors.ink }}>
                  {ID_LABEL[t]}
                </AppText>
              </Pressable>
            );
          })}
        </View>
      </View>

      <TextField
        label={value.idType === 'ktp' ? 'NIK' : 'Nomor dokumen'}
        icon={IdCard}
        value={value.idNumber}
        onChangeText={(v) => onChange({ ...value, idNumber: v })}
        placeholder={value.idType === 'ktp' ? '16 angka di KTP' : 'Nomor di dokumen'}
        keyboardType={value.idType === 'ktp' ? 'number-pad' : 'default'}
        autoCapitalize="characters"
        error={errors?.idNumber}
      />

      {value.idPhoto ? (
        <View style={[styles.photo, { backgroundColor: colors.surfaceSunken }]}>
          <Image
            source={{ uri: proofUri(value.idPhoto) }}
            style={[styles.thumb, { backgroundColor: colors.line }]}
            accessibilityLabel="Foto dokumen identitas"
            accessibilityIgnoresInvertColors
          />
          <View style={styles.flex}>
            <AppText variant="bodyStrong">Foto dokumen terlampir</AppText>
            <Pressable accessibilityRole="button" onPress={pick} hitSlop={space[2]} disabled={busy}>
              <AppText variant="caption" color="primaryText">
                Ganti foto
              </AppText>
            </Pressable>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Hapus foto dokumen"
            onPress={() => {
              dropUnsaved(value.idPhoto);
              onChange({ ...value, idPhoto: undefined });
            }}
            style={styles.iconBtn}
          >
            <X size={20} color={colors.inkMuted} />
          </Pressable>
        </View>
      ) : (
        <Pressable
          accessibilityRole="button"
          accessibilityHint="Pilih foto dokumen dari galeri"
          onPress={pick}
          disabled={busy}
          style={[styles.photo, styles.attach, { borderColor: colors.lineStrong }]}
        >
          <ImagePlus size={20} color={colors.ink} />
          <View style={styles.flex}>
            <AppText variant="bodyStrong">Lampirkan foto dokumen</AppText>
            <AppText variant="caption" color="inkMuted">
              Foto KTP atau identitas lain dari galeri
            </AppText>
          </View>
        </Pressable>
      )}
      <AppText variant="caption" color="inkMuted">
        Data identitas hanya tersimpan di HP ini dan di Google Drive Anda.
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, minWidth: 0 },
  group: { gap: space[3] },
  phoneRow: { flexDirection: 'row', alignItems: 'flex-start', gap: space[1] },
  iconBtn: { width: TOUCH, height: TOUCH, marginTop: space[5], alignItems: 'center', justifyContent: 'center' },
  addRow: { flexDirection: 'row', alignItems: 'center', gap: space[2], minHeight: TOUCH, alignSelf: 'flex-start' },
  label: { marginBottom: space[2] },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space[2] },
  chip: { minHeight: TOUCH, paddingHorizontal: space[4], borderRadius: radius.pill, borderWidth: 1, justifyContent: 'center' },
  photo: { flexDirection: 'row', alignItems: 'center', gap: space[3], minHeight: TOUCH, padding: space[2], borderRadius: radius.md },
  attach: { borderWidth: 1.5, borderStyle: 'dashed', paddingHorizontal: space[4] },
  thumb: { width: TOUCH, height: TOUCH, borderRadius: radius.sm },
});
