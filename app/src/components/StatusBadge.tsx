import { ArrowDownLeft, ArrowUpRight, CalendarClock, CircleCheck, TriangleAlert } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';
import { loanStatus, statusLabel } from '../data/format';
import type { Direction, Loan } from '../data/types';
import { useAppTheme } from '../theme/ThemeProvider';
import { radius, space } from '../theme/tokens';
import { AppText } from './AppText';

export function StatusBadge({ loan }: { loan: Loan }) {
  const { colors } = useAppTheme();
  const s = loanStatus(loan);
  const map = {
    running: { bg: colors.surfaceSunken, fg: colors.inkMuted, Icon: null },
    due: { bg: colors.inverse, fg: colors.onInverse, Icon: CalendarClock },
    late: { bg: colors.dangerSoft, fg: colors.danger, Icon: TriangleAlert },
    paid: { bg: colors.successSoft, fg: colors.success, Icon: CircleCheck },
  } as const;
  const { bg, fg, Icon } = map[s];
  return <Badge bg={bg} fg={fg} label={statusLabel(loan)} Icon={Icon} />;
}

export function DirectionBadge({ direction }: { direction: Direction }) {
  const { colors } = useAppTheme();
  return direction === 'lent' ? (
    <Badge bg={colors.lentSoft} fg={colors.lent} label="Piutang" Icon={ArrowDownLeft} />
  ) : (
    <Badge bg={colors.borrowedSoft} fg={colors.borrowed} label="Utang" Icon={ArrowUpRight} />
  );
}

function Badge({
  bg,
  fg,
  label,
  Icon,
}: {
  bg: string;
  fg: string;
  label: string;
  Icon: typeof CircleCheck | null;
}) {
  return (
    <View style={[styles.badge, { backgroundColor: bg }]}>
      {Icon && <Icon size={14} color={fg} strokeWidth={2.5} />}
      <AppText variant="overline" style={{ color: fg, letterSpacing: 0.44 }}>
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: space[1],
    minHeight: 24,
    paddingHorizontal: space[2],
    borderRadius: radius.sm,
  },
});
