import { StyleSheet, View, type ViewProps } from 'react-native';
import { useAppTheme } from '../theme/ThemeProvider';
import { radius, shadow, space } from '../theme/tokens';

export function Card({ style, ...rest }: ViewProps) {
  const { colors, scheme } = useAppTheme();
  return (
    <View
      {...rest}
      style={[
        styles.card,
        { backgroundColor: colors.surfaceRaised, borderColor: colors.line },
        scheme === 'light' && shadow[1],
        style,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderRadius: radius.lg,
    padding: space[5],
  },
});
