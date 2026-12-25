import { ArrowLeft, X, type LucideIcon } from 'lucide-react-native';
import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';
import { useAppTheme } from '../theme/ThemeProvider';
import { space, TOUCH } from '../theme/tokens';
import { AppText } from './AppText';

type Props = {
  children: ReactNode;
  edges?: Edge[];
};

export function Screen({ children, edges = ['top'] }: Props) {
  const { colors } = useAppTheme();
  return (
    <SafeAreaView edges={edges} style={[styles.flex, { backgroundColor: colors.surface }]}>
      {children}
    </SafeAreaView>
  );
}

type AppBarProps = {
  title: string;
  /** back = panah kiri, close = X (untuk modal), none = tanpa tombol */
  leading?: 'back' | 'close' | 'none';
  actions?: { icon: LucideIcon; label: string; onPress: () => void }[];
};

export function AppBar({ title, leading = 'back', actions = [] }: AppBarProps) {
  const { colors } = useAppTheme();
  const Lead = leading === 'close' ? X : ArrowLeft;
  return (
    <View style={styles.bar}>
      {leading !== 'none' && (
        <IconButton icon={Lead} label={leading === 'close' ? 'Tutup' : 'Kembali'} onPress={() => router.back()} color={colors.ink} />
      )}
      <AppText variant="title" numberOfLines={1} style={[styles.flex, leading === 'none' && { paddingLeft: space[2] }]} accessibilityRole="header">
        {title}
      </AppText>
      {actions.map((a) => (
        <IconButton key={a.label} icon={a.icon} label={a.label} onPress={a.onPress} color={colors.ink} />
      ))}
    </View>
  );
}

export function IconButton({ icon: Icon, label, onPress, color }: { icon: LucideIcon; label: string; onPress: () => void; color: string }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [styles.iconBtn, pressed && { opacity: 0.6 }]}
    >
      <Icon size={24} color={color} strokeWidth={2} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  bar: { minHeight: 56, flexDirection: 'row', alignItems: 'center', paddingHorizontal: space[2], gap: space[1] },
  iconBtn: { width: TOUCH, height: TOUCH, alignItems: 'center', justifyContent: 'center', borderRadius: 999 },
});
