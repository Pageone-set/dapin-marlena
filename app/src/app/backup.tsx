import { CircleCheck, CloudDownload, CloudUpload, TriangleAlert } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Switch, View } from 'react-native';
import { AppText } from '../components/AppText';
import { Avatar } from '../components/Avatar';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { AppBar, Screen } from '../components/Screen';
import { relativeTime } from '../data/format';
import { useStore } from '../data/store';
import { pruneProofs } from '../data/proofs';
import { backupNow, fetchRemote, restoreProofs } from '../services/backup';
import { currentAccount, signIn, signOut, type DriveAccount } from '../services/googleDrive';
import { useAppTheme } from '../theme/ThemeProvider';
import { space } from '../theme/tokens';

type Busy = null | 'account' | 'backup' | 'restore';

function when(iso: string) {
  const d = new Date(iso);
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${relativeTime(iso)} (${hh}.${mm})`;
}

export default function Backup() {
  const { db, setMeta, replaceAll } = useStore();
  const { colors } = useAppTheme();
  const [account, setAccount] = useState<DriveAccount | null>(null);
  const [busy, setBusy] = useState<Busy>('account');

  useEffect(() => {
    currentAccount()
      .then(setAccount)
      .catch(() => setAccount(null))
      .finally(() => setBusy(null));
  }, []);

  const run = async (kind: Exclude<Busy, null>, f: () => Promise<void>) => {
    setBusy(kind);
    try {
      await f();
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      if (kind === 'backup') setMeta({ lastBackupError: msg });
      Alert.alert('Tidak berhasil', msg);
    } finally {
      setBusy(null);
    }
  };

  const onSignIn = () => run('account', async () => setAccount(await signIn()));

  const onSignOut = () =>
    run('account', async () => {
      await signOut();
      setAccount(null);
    });

  const onBackup = () =>
    run('backup', async () => {
      const info = await backupNow(db);
      setMeta({ lastBackupAt: info.modifiedTime, lastBackupError: undefined });
    });

  const onRestore = () =>
    run('restore', async () => {
      const remote = await fetchRemote();
      if (!remote) {
        Alert.alert('Belum ada backup', 'Tidak ditemukan backup Dapin di Google Drive akun ini.');
        return;
      }
      Alert.alert(
        'Pulihkan dari Drive?',
        `Data di HP ini (${db.loans.length} catatan) akan diganti dengan backup ${when(remote.info.modifiedTime)} berisi ${remote.db.loans.length} catatan.`,
        [
          { text: 'Batal', style: 'cancel' },
          {
            text: 'Pulihkan',
            style: 'destructive',
            onPress: () =>
              run('restore', async () => {
                const next = {
                  ...remote.db,
                  meta: { ...remote.db.meta, lastBackupAt: remote.info.modifiedTime, lastBackupError: undefined },
                };
                replaceAll(next);
                pruneProofs(next);
                await restoreProofs(next);
              }),
          },
        ],
      );
    });

  const status = db.meta.lastBackupError
    ? { Icon: TriangleAlert, color: colors.danger, title: 'Backup gagal', body: db.meta.lastBackupError }
    : db.meta.lastBackupAt
      ? { Icon: CircleCheck, color: colors.success, title: 'Backup berhasil', body: `Terakhir ${when(db.meta.lastBackupAt)}` }
      : { Icon: CloudUpload, color: colors.inkMuted, title: 'Belum pernah dicadangkan', body: `${db.loans.length} catatan hanya ada di HP ini.` };

  return (
    <Screen edges={['top', 'bottom']}>
      <AppBar title="Backup Google Drive" />
      <ScrollView contentContainerStyle={styles.body}>
        {busy === 'account' && !account ? (
          <ActivityIndicator color={colors.primaryText} style={{ marginTop: space[6] }} />
        ) : account ? (
          <Card style={styles.row}>
            <Avatar name={account.name ?? account.email} />
            <View style={styles.flex}>
              <AppText variant="subtitle" numberOfLines={1}>
                {account.name ?? 'Akun Google'}
              </AppText>
              <AppText variant="caption" color="inkMuted" numberOfLines={1}>
                {account.email}
              </AppText>
            </View>
            <Button variant="ghost" label="Keluar" onPress={onSignOut} disabled={!!busy} />
          </Card>
        ) : (
          <Card style={{ gap: space[3] }}>
            <AppText variant="subtitle">Hubungkan Google Drive</AppText>
            <AppText variant="body" color="inkMuted">
              Masuk dengan akun Google untuk mencadangkan catatan. Jika HP hilang atau diganti, data bisa dipulihkan.
            </AppText>
            <Button label="Masuk dengan Google" onPress={onSignIn} loading={busy === 'account'} block />
          </Card>
        )}

        <Card>
          <View style={styles.statusHead}>
            <status.Icon size={20} color={status.color} />
            <AppText variant="bodyStrong">{status.title}</AppText>
          </View>
          <AppText variant="caption" color="inkMuted" style={{ marginTop: space[1] }}>
            {status.body}
          </AppText>
        </Card>

        <Button
          label={busy === 'backup' ? 'Mencadangkan…' : 'Cadangkan sekarang'}
          icon={CloudUpload}
          onPress={onBackup}
          loading={busy === 'backup'}
          disabled={!account || (!!busy && busy !== 'backup')}
          block
        />
        <Button
          variant="secondary"
          label="Pulihkan dari Drive"
          icon={CloudDownload}
          onPress={onRestore}
          loading={busy === 'restore'}
          disabled={!account || (!!busy && busy !== 'restore')}
          block
        />

        <Card style={styles.row}>
          <View style={styles.flex}>
            <AppText variant="body">Backup otomatis harian</AppText>
            <AppText variant="caption" color="inkMuted">
              Saat aplikasi dibuka, bila backup terakhir lebih dari 24 jam
            </AppText>
          </View>
          <Switch
            accessibilityLabel="Backup otomatis harian"
            value={db.meta.autoBackup}
            onValueChange={(v) => setMeta({ autoBackup: v })}
            trackColor={{ true: colors.primary, false: colors.lineStrong }}
            thumbColor={colors.surfaceRaised}
          />
        </Card>

        <AppText variant="caption" color="inkMuted">
          Data dan foto bukti disimpan di folder aplikasi tersembunyi di Google Drive Anda. Dapin tidak bisa membaca file Drive lainnya.
        </AppText>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, minWidth: 0 },
  body: { padding: space[4], gap: space[4], paddingBottom: space[8] },
  row: { flexDirection: 'row', alignItems: 'center', gap: space[3] },
  statusHead: { flexDirection: 'row', alignItems: 'center', gap: space[2] },
});
