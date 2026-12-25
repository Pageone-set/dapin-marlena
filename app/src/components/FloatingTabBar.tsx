import type { BottomTabBarProps } from 'expo-router/tabs';
import { ChartPie, House, Settings, Users, type LucideIcon } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppTheme } from '../theme/ThemeProvider';
import { radius, shadow, space } from '../theme/tokens';
import { AppText } from './AppText';

const BAR_HEIGHT = 64;
/** Ruang yang harus disisakan konten di bawah layar tab (tinggi bar + jarak bawah). */
export const TAB_BAR_SPACE = BAR_HEIGHT + space[5];

const ICONS: Record<string, LucideIcon> = {
  index: House,
  contacts: Users,
  reports: ChartPie,
  settings: Settings,
};

export function FloatingTabBar({ state, descriptors, emitter, navigateToTab }: BottomTabBarProps) {
  const { colors } = useAppTheme();
  const insets = useSafeAreaInsets();
  return (
    <View
      pointerEvents="box-none"
      style={[styles.wrap, { bottom: space[5] + insets.bottom }]}
    >
      <View accessibilityRole="tablist" style={[styles.bar, shadow[2], { backgroundColor: colors.inverse }]}>
        {state.routes.map((route, index) => {
          const focused = state.index === index;
          const { options } = descriptors[route.key];
          const label = typeof options.title === 'string' ? options.title : route.name;
          const Icon = ICONS[route.name] ?? House;
          const onPress = () => {
            const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
            if (!focused && !event.defaultPrevented) navigateToTab(route.key);
          };
          return (
            <Pressable
              key={route.key}
              accessibilityRole="tab"
              accessibilityLabel={label}
              accessibilityState={{ selected: focused }}
              onPress={onPress}
              style={[styles.tab, focused && { backgroundColor: colors.primary, paddingHorizontal: space[4] }]}
            >
              <Icon size={22} color={focused ? colors.onPrimary : colors.onInverseMuted} strokeWidth={2} />
              {focused ? (
                <AppText variant="caption" style={{ color: colors.onPrimary, fontSize: 14 }}>
                  {label}
                </AppText>
              ) : null}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: space[5], right: space[5] },
  bar: {
    height: BAR_HEIGHT,
    borderRadius: radius.pill,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: space[2],
  },
  tab: {
    minWidth: 56,
    height: 48,
    borderRadius: radius.pill,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
});
