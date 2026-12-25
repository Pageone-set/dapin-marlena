import { Tabs } from 'expo-router/tabs';
import { FloatingTabBar } from '../../components/FloatingTabBar';
import { useAppTheme } from '../../theme/ThemeProvider';

export default function TabsLayout() {
  const { colors } = useAppTheme();
  return (
    <Tabs
      tabBar={(props) => <FloatingTabBar {...props} />}
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colors.surface } }}
    >
      <Tabs.Screen name="index" options={{ title: 'Beranda' }} />
      <Tabs.Screen name="contacts" options={{ title: 'Kontak' }} />
      <Tabs.Screen name="reports" options={{ title: 'Laporan' }} />
      <Tabs.Screen name="settings" options={{ title: 'Pengaturan' }} />
    </Tabs>
  );
}
