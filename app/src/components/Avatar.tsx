import { StyleSheet, View } from 'react-native';
import { initials } from '../data/format';
import type { Direction } from '../data/types';
import { useAppTheme } from '../theme/ThemeProvider';
import { radius } from '../theme/tokens';
import { AppText } from './AppText';

export function Avatar({ name, direction, size = 44 }: { name: string; direction?: Direction; size?: number }) {
  const { colors } = useAppTheme();
  const bg = direction === 'borrowed' ? colors.borrowedSoft : colors.lentSoft;
  const fg = direction === 'borrowed' ? colors.borrowed : colors.lent;
  return (
    <View
      importantForAccessibility="no"
      style={[styles.a, { width: size, height: size, backgroundColor: bg }]}
    >
      <AppText variant="bodyStrong" style={{ color: fg }}>
        {initials(name)}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  a: { borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
});
