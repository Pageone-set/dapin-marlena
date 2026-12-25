import { Plus } from 'lucide-react-native';
import { Pressable, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppTheme } from '../theme/ThemeProvider';
import { radius, shadow, space } from '../theme/tokens';
import { TAB_BAR_SPACE } from './FloatingTabBar';

/** Tombol bulat lava di atas tab bar mengambang. `label` dipakai untuk pembaca layar. */
export function Fab({ label, onPress }: { label: string; onPress: () => void }) {
  const { colors } = useAppTheme();
  const insets = useSafeAreaInsets();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [
        styles.fab,
        shadow[2],
        {
          backgroundColor: colors.primary,
          bottom: TAB_BAR_SPACE + insets.bottom + space[3],
          transform: [{ scale: pressed ? 0.95 : 1 }],
        },
      ]}
    >
      <Plus size={28} color={colors.onPrimary} strokeWidth={2.5} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  fab: {
    position: 'absolute',
    right: space[5],
    width: 60,
    height: 60,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
