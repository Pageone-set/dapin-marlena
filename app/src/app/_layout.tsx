import {
  Urbanist_500Medium,
  Urbanist_600SemiBold,
  Urbanist_700Bold,
  Urbanist_800ExtraBold,
  useFonts,
} from '@expo-google-fonts/urbanist';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import * as SystemUI from 'expo-system-ui';
import { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StoreProvider, useStore } from '../data/store';
import { useAutoBackup } from '../services/useAutoBackup';
import { AppThemeProvider, useAppTheme } from '../theme/ThemeProvider';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Urbanist_500Medium,
    Urbanist_600SemiBold,
    Urbanist_700Bold,
    Urbanist_800ExtraBold,
  });

  return (
    <SafeAreaProvider>
      <AppThemeProvider>
        <StoreProvider>
          <Navigation fontsLoaded={fontsLoaded} />
        </StoreProvider>
      </AppThemeProvider>
    </SafeAreaProvider>
  );
}

function Navigation({ fontsLoaded }: { fontsLoaded: boolean }) {
  const { colors, scheme } = useAppTheme();
  const { ready } = useStore();
  useAutoBackup();

  useEffect(() => {
    SystemUI.setBackgroundColorAsync(colors.surface);
  }, [colors.surface]);

  useEffect(() => {
    if (fontsLoaded && ready) SplashScreen.hideAsync();
  }, [fontsLoaded, ready]);

  if (!fontsLoaded || !ready) return null;

  const base = scheme === 'dark' ? DarkTheme : DefaultTheme;
  const navTheme = {
    ...base,
    colors: {
      ...base.colors,
      background: colors.surface,
      card: colors.surfaceRaised,
      text: colors.ink,
      border: colors.line,
      primary: colors.primary,
    },
  };

  return (
    <ThemeProvider value={navTheme}>
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.surface } }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="welcome" options={{ animation: 'fade' }} />
        <Stack.Screen name="loan/new" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
        <Stack.Screen name="loan/[id]" />
        <Stack.Screen name="backup" />
        <Stack.Screen name="contact/[name]" />
      </Stack>
    </ThemeProvider>
  );
}
