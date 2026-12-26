import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from '../../components/AppText';
import { Button } from '../../components/Button';
import { IdentityFields, PhoneFields } from '../../components/ContactFields';
import { AppBar, Screen } from '../../components/Screen';
import { draftErrors, draftFrom, draftToInfo } from '../../data/contacts';
import { useContact, useStore } from '../../data/store';
import { useAppTheme } from '../../theme/ThemeProvider';
import { space } from '../../theme/tokens';

/** Ubah nomor telepon dan dokumen identitas satu peminjam. */
export default function ContactEdit() {
  const { name = '' } = useLocalSearchParams<{ name: string }>();
  const info = useContact(name);
  const { saveContact } = useStore();
  const { colors } = useAppTheme();
  const insets = useSafeAreaInsets();
  const [draft, setDraft] = useState(() => draftFrom(info));
  const [submitted, setSubmitted] = useState(false);
  const errors = draftErrors(draft);

  const save = () => {
    setSubmitted(true);
    if (errors.any) return;
    saveContact(name, draftToInfo(draft));
    router.back();
  };

  return (
    <Screen edges={['top']}>
      <AppBar title="Data kontak" />
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
          <View>
            <AppText variant="caption" color="inkMuted">
              Peminjam
            </AppText>
            <AppText variant="title" numberOfLines={2}>
              {name}
            </AppText>
          </View>
          <AppText variant="subtitle" accessibilityRole="header">
            Nomor telepon
          </AppText>
          <PhoneFields value={draft} onChange={setDraft} errors={submitted ? errors : undefined} />
          <AppText variant="subtitle" accessibilityRole="header" style={{ marginTop: space[2] }}>
            Dokumen identitas
          </AppText>
          <IdentityFields
            value={draft}
            onChange={setDraft}
            errors={submitted ? errors : undefined}
            savedPhoto={info?.idPhoto}
          />
        </ScrollView>
        <View
          style={[
            styles.actions,
            { backgroundColor: colors.surfaceRaised, borderTopColor: colors.line, paddingBottom: space[4] + insets.bottom },
          ]}
        >
          <Button label="Simpan data kontak" onPress={save} block />
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  body: { padding: space[4], gap: space[4], paddingBottom: space[8] },
  actions: { paddingHorizontal: space[4], paddingTop: space[3], borderTopWidth: StyleSheet.hairlineWidth },
});
