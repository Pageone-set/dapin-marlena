import type { ExpoConfig } from 'expo/config';

// Nilai sensitif/berbeda per lingkungan dibaca dari environment variable
// (lokal: file .env, CI: GitHub Secrets). Lihat README "Google Drive".
const iosUrlScheme =
  process.env.GOOGLE_IOS_URL_SCHEME ?? 'com.googleusercontent.apps.replace-me';

const config: ExpoConfig = {
  name: 'Dapin Marlena',
  slug: 'dapin',
  scheme: 'dapin',
  version: '1.0.0',
  orientation: 'portrait',
  icon: './assets/icon.png',
  userInterfaceStyle: 'automatic',
  backgroundColor: '#FBFBFB',
  ios: {
    supportsTablet: false,
    bundleIdentifier: 'id.dapin.app',
  },
  android: {
    package: 'id.dapin.app',
    versionCode: Number(process.env.ANDROID_VERSION_CODE ?? 1),
    adaptiveIcon: {
      backgroundColor: '#FFFFFF',
      foregroundImage: './assets/android-icon-foreground.png',
      backgroundImage: './assets/android-icon-background.png',
      monochromeImage: './assets/android-icon-monochrome.png',
    },
    predictiveBackGestureEnabled: false,
  },
  plugins: [
    'expo-router',
    'expo-font',
    [
      'expo-splash-screen',
      {
        image: './assets/splash-icon.png',
        imageWidth: 160,
        backgroundColor: '#FBFBFB',
        dark: { backgroundColor: '#151419' },
      },
    ],
    ['@react-native-google-signin/google-signin', { iosUrlScheme }],
    '@react-native-community/datetimepicker',
    [
      'expo-image-picker',
      {
        // Hanya galeri (screenshot bukti transfer); kamera dan mikrofon tidak dipakai.
        photosPermission: 'Dapin Marlena membuka galeri untuk melampirkan bukti pembayaran.',
        cameraPermission: false,
        microphonePermission: false,
      },
    ],
    './plugins/withReleaseSigning',
  ],
  experiments: {
    typedRoutes: true,
  },
};

export default config;
