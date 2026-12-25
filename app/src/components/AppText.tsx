import { Text, type TextProps } from 'react-native';
import { useAppTheme } from '../theme/ThemeProvider';
import { type, type Colors, type TypeVariant } from '../theme/tokens';

type Props = TextProps & {
  variant?: TypeVariant;
  color?: keyof Colors;
};

/** Semua teks aplikasi lewat komponen ini agar hirarki tipografi konsisten. */
export function AppText({ variant = 'body', color = 'ink', style, ...rest }: Props) {
  const { colors } = useAppTheme();
  return (
    <Text
      maxFontSizeMultiplier={1.3}
      {...rest}
      style={[type[variant], { color: colors[color] }, style]}
    />
  );
}
