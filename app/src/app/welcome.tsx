import { router } from 'expo-router';
import { ArrowRight, CloudDownload, Lock, WifiOff, type LucideIcon } from 'lucide-react-native';
import { Image, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle, Rect } from 'react-native-svg';
import { AppText } from '../components/AppText';
import { Button } from '../components/Button';
import { useStore } from '../data/store';
import { palette, radius, space } from '../theme/tokens';

/** Layar Sambutan (F1). Selalu gelap, apa pun tema sistem, sesuai wireframe. */
const c = palette.dark;

export default function Welcome() {
  const { setMeta } = useStore();

  const start = () => {
    setMeta({ onboarded: true });
    router.replace('/');
  };
  const restore = () => {
    setMeta({ onboarded: true });
    router.replace('/');
    router.push('/backup');
  };

  return (
    <View style={[styles.root, { backgroundColor: palette.light.inverse }]}>
      <Svg width={400} height={420} style={styles.art} importantForAccessibility="no-hide-descendants">
        <Circle cx={320} cy={70} r={130} fill={c.primary} opacity={0.14} />
        <Circle cx={320} cy={70} r={76} fill={c.primary} opacity={0.22} />
        <Rect x={-40} y={280} width={200} height={200} rx={48} fill={c.surfaceRaised} />
      </Svg>
      <SafeAreaView style={styles.flex} edges={['top', 'bottom']}>
        <View style={styles.body}>
          <View style={[styles.logo, { backgroundColor: palette.light.surface }]}>
            <Image
              source={require('../../assets/logo-mark.png')}
              style={styles.logoImg}
              resizeMode="contain"
              accessibilityLabel="Logo Dapin Marlena"
            />
          </View>
          <AppText variant="overline" style={{ color: c.primaryText, marginTop: space[8] }}>
            Dapin Marlena
          </AppText>
          <AppText variant="display" accessibilityRole="header" style={{ color: c.ink, marginTop: space[2] }}>
            Catat pinjaman,{'\n'}tanpa canggung.
          </AppText>
          <AppText variant="body" style={{ color: c.inkMuted, marginTop: space[3] }}>
            Siapa meminjam berapa, kapan kembali. Data di HP Anda, cadangan di Google Drive Anda.
          </AppText>
          <View style={styles.chips}>
            <Chip icon={WifiOff} label="Tanpa internet" />
            <Chip icon={Lock} label="Tanpa akun baru" />
          </View>
        </View>
        <View style={styles.actions}>
          <Button label="Mulai mencatat" icon={ArrowRight} onPress={start} block />
          <Button
            label="Pulihkan dari Google Drive"
            icon={CloudDownload}
            variant="secondary"
            onPress={restore}
            block
            style={{ backgroundColor: 'transparent', borderColor: c.line }}
            textColor={c.ink}
          />
        </View>
      </SafeAreaView>
    </View>
  );
}

function Chip({ icon: Icon, label }: { icon: LucideIcon; label: string }) {
  return (
    <View style={[styles.chip, { backgroundColor: c.surfaceRaised, borderColor: c.line }]}>
      <Icon size={16} color={c.ink} />
      <AppText variant="caption" style={{ color: c.ink, fontSize: 14 }}>
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  flex: { flex: 1 },
  art: { position: 'absolute', top: 40, left: 0 },
  body: { flex: 1, paddingHorizontal: space[6], paddingTop: space[12] },
  logo: { width: 96, height: 96, borderRadius: 28, padding: 12 },
  logoImg: { width: '100%', height: '100%' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space[2], marginTop: space[6] },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[1],
    height: 36,
    paddingHorizontal: space[4],
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  actions: { gap: space[3], paddingHorizontal: space[5], paddingBottom: space[6] },
});
