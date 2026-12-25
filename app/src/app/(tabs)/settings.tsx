import Constants from 'expo-constants';
import { router } from 'expo-router';
import { ChevronRight, CloudUpload, Info, type LucideIcon } from 'lucide-react-native';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { TAB_BAR_SPACE } from '../../components/FloatingTabBar';
import { AppText } from '../../components/AppText';
import { Card } from '../../components/Card';
import { AppBar, Screen } from '../../components/Screen';
import { relativeTime } from '../../data/format';
import { useStore } from '../../data/store';
import { useAppTheme } from '../../theme/ThemeProvider';
import { space, TOUCH } from '../../theme/tokens';

export default function Settings() {
  const { db } = useStore();
  const backupText = db.meta.lastBackupError
    ? 'Backup terakhir gagal'
    : db.meta.lastBackupAt
      ? `Terakhir ${relativeTime(db.meta.lastBackupAt)}`
      : 'Belum pernah';

  return (
    <Screen>
      <AppBar title="Pengaturan" leading="none" />
      <ScrollView contentContainerStyle={styles.body}>
        <AppText variant="overline" color="inkMuted">
          Data
        </AppText>
        <Card style={styles.group}>
          <Row icon={CloudUpload} title="Backup Google Drive" subtitle={backupText} onPress={() => router.push('/backup')} />
        </Card>
        <AppText variant="overline" color="inkMuted" style={{ marginTop: space[3] }}>
          Tentang
        </AppText>
        <Card style={styles.group}>
          <Row
            icon={Info}
            title="Dapin"
            subtitle={`Versi ${Constants.expoConfig?.version ?? '1.0.0'} · ${db.loans.length} catatan di HP ini`}
          />
        </Card>
      </ScrollView>
    </Screen>
  );
}

function Row({ icon: Icon, title, subtitle, onPress }: { icon: LucideIcon; title: string; subtitle?: string; onPress?: () => void }) {
  const { colors } = useAppTheme();
  return (
    <Pressable
      disabled={!onPress}
      accessibilityRole={onPress ? 'button' : 'text'}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && { opacity: 0.7 }]}
    >
      <Icon size={24} color={colors.ink} />
      <View style={styles.flex}>
        <AppText variant="body">{title}</AppText>
        {subtitle ? (
          <AppText variant="caption" color="inkMuted">
            {subtitle}
          </AppText>
        ) : null}
      </View>
      {onPress && <ChevronRight size={20} color={colors.inkMuted} />}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  body: { padding: space[5], gap: space[2], paddingBottom: TAB_BAR_SPACE + space[8] },
  group: { paddingVertical: space[1] },
  row: { flexDirection: 'row', alignItems: 'center', gap: space[3], minHeight: TOUCH + space[2] },
});
