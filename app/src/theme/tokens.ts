/**
 * Salinan 1:1 dari design system "Dapin Marlena" (design/project/tokens.json).
 * Ubah token di design system dulu, lalu samakan di sini.
 */
import type { TextStyle } from 'react-native';

export const palette = {
  light: {
    surface: '#FBFBFB',
    surfaceRaised: '#FFFFFF',
    surfaceSunken: '#F2F2F3',
    line: '#E6E6E8',
    lineStrong: '#878787',
    ink: '#151419',
    inkMuted: '#5F5F66',
    iconMuted: '#878787',
    primary: '#F56E0F',
    onPrimary: '#151419',
    primaryText: '#B54C05',
    primarySoft: '#FEEDE0',
    inverse: '#151419',
    inverseRaised: '#262626',
    onInverse: '#FBFBFB',
    onInverseMuted: '#A6A6AB',
    lent: '#B54C05',
    lentSoft: '#FEEDE0',
    borrowed: '#151419',
    borrowedSoft: '#F2F2F3',
    success: '#1E7A4C',
    successSoft: '#E4F4EA',
    danger: '#C2262E',
    dangerSoft: '#FDE6E7',
    scrim: 'rgba(21,20,25,0.48)',
  },
  dark: {
    surface: '#151419',
    surfaceRaised: '#1B1B1E',
    surfaceSunken: '#0F0F12',
    line: '#262626',
    lineStrong: '#878787',
    ink: '#FBFBFB',
    inkMuted: '#A6A6AB',
    iconMuted: '#878787',
    primary: '#F56E0F',
    onPrimary: '#151419',
    primaryText: '#F56E0F',
    primarySoft: '#33200F',
    inverse: '#262626',
    inverseRaised: '#1B1B1E',
    onInverse: '#FBFBFB',
    onInverseMuted: '#A6A6AB',
    lent: '#F56E0F',
    lentSoft: '#33200F',
    borrowed: '#FBFBFB',
    borrowedSoft: '#262626',
    success: '#4ADE91',
    successSoft: '#12301F',
    danger: '#FF7A7F',
    dangerSoft: '#3B1719',
    scrim: 'rgba(0,0,0,0.64)',
  },
} as const;

export type Colors = { [K in keyof (typeof palette)['light']]: string };

export const space = {
  1: 4,
  2: 8,
  3: 12,
  4: 16,
  5: 20,
  6: 24,
  8: 32,
  12: 48,
} as const;

export const radius = {
  sm: 10,
  md: 16,
  lg: 24,
  pill: 999,
} as const;

/** Nama file font dari @expo-google-fonts/urbanist per berat. Isi teks memakai 500. */
export const fontFamily = {
  500: 'Urbanist_500Medium',
  600: 'Urbanist_600SemiBold',
  700: 'Urbanist_700Bold',
  800: 'Urbanist_800ExtraBold',
} as const;

const tnum: TextStyle['fontVariant'] = ['tabular-nums'];

export const type = {
  amountDisplay: { fontFamily: fontFamily[700], fontSize: 40, lineHeight: 44, letterSpacing: -1.2, fontVariant: tnum },
  amountHero: { fontFamily: fontFamily[700], fontSize: 36, lineHeight: 40, letterSpacing: -1.08, fontVariant: tnum },
  amountLg: { fontFamily: fontFamily[700], fontSize: 28, lineHeight: 34, letterSpacing: -0.56, fontVariant: tnum },
  amount: { fontFamily: fontFamily[700], fontSize: 17, lineHeight: 24, fontVariant: tnum },
  display: { fontFamily: fontFamily[800], fontSize: 38, lineHeight: 42, letterSpacing: -1.14 },
  titleLg: { fontFamily: fontFamily[700], fontSize: 28, lineHeight: 34, letterSpacing: -0.56 },
  title: { fontFamily: fontFamily[700], fontSize: 20, lineHeight: 26, letterSpacing: -0.2 },
  subtitle: { fontFamily: fontFamily[600], fontSize: 17, lineHeight: 24 },
  body: { fontFamily: fontFamily[500], fontSize: 16, lineHeight: 24 },
  bodyStrong: { fontFamily: fontFamily[700], fontSize: 16, lineHeight: 24 },
  caption: { fontFamily: fontFamily[600], fontSize: 13, lineHeight: 18 },
  overline: { fontFamily: fontFamily[700], fontSize: 11, lineHeight: 16, letterSpacing: 0.88, textTransform: 'uppercase' },
} satisfies Record<string, TextStyle>;

export type TypeVariant = keyof typeof type;

export const shadow = {
  1: {
    shadowColor: '#151419',
    shadowOpacity: 0.05,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 1,
  },
  2: {
    shadowColor: '#151419',
    shadowOpacity: 0.18,
    shadowRadius: 32,
    shadowOffset: { width: 0, height: 12 },
    elevation: 8,
  },
} as const;

/** Target sentuh minimum (space-12). */
export const TOUCH = space[12];
