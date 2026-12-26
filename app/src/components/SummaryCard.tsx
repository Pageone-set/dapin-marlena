import { ArrowDownLeft, Clock, type LucideIcon } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';
import { rupiah, rupiahShort } from '../data/format';
import { useAppTheme } from '../theme/ThemeProvider';
import { radius, space } from '../theme/tokens';
import { AppText } from './AppText';

type Props = {
  /** Sisa semua piutang aktif. */
  outstanding: number;
  /** Nominal cicilan/jatuh tempo yang sudah lewat dan belum dibayar. */
  overdue: number;
  activeCount: number;
  /** Nominal pembayaran masuk per hari, 7 hari terakhir (lama → baru). */
  week?: number[];
};

/** Kartu hero Beranda: blok `inverse` dengan piutang berjalan, grafik 7 hari, uang masuk, dan terlambat. */
export function SummaryCard({ outstanding, overdue, activeCount, week = [] }: Props) {
  const { colors } = useAppTheme();
  const received = week.reduce((a, v) => a + v, 0);
  const max = Math.max(1, ...week);
  return (
    <View
      accessible
      accessibilityLabel={`Piutang berjalan ${rupiah(outstanding)}. ${activeCount} pinjaman aktif. Masuk 7 hari terakhir ${rupiah(received)}. Terlambat ${rupiah(overdue)}.`}
      style={[styles.card, { backgroundColor: colors.inverse }]}
    >
      <AppText variant="overline" style={{ color: colors.onInverseMuted }}>
        Piutang berjalan
      </AppText>
      <AppText
        variant="amountHero"
        style={{ color: colors.onInverse, marginTop: space[1] }}
        adjustsFontSizeToFit
        numberOfLines={1}
      >
        {rupiah(outstanding)}
      </AppText>
      <View style={styles.trendRow}>
        <View style={[styles.chip, { backgroundColor: colors.primary }]}>
          <AppText variant="caption" style={{ color: colors.onPrimary }}>
            {activeCount} pinjaman aktif
          </AppText>
        </View>
        {week.length > 0 && (
          <View style={styles.bars} importantForAccessibility="no-hide-descendants">
            {week.map((v, i) => (
              <View
                key={i}
                style={[
                  styles.bar,
                  {
                    height: 6 + Math.round((v / max) * 26),
                    backgroundColor: i === week.length - 1 ? colors.primary : colors.inverseRaised,
                  },
                ]}
              />
            ))}
          </View>
        )}
      </View>
      <View style={styles.split}>
        <Cell label="Minggu ini" value={received} icon={ArrowDownLeft} dotBg={colors.primary} dotFg={colors.onPrimary} />
        <Cell label="Terlambat" value={overdue} icon={Clock} dotBg={colors.onInverse} dotFg={colors.inverse} />
      </View>
    </View>
  );
}

function Cell({
  label,
  value,
  icon: Icon,
  dotBg,
  dotFg,
}: {
  label: string;
  value: number;
  icon: LucideIcon;
  dotBg: string;
  dotFg: string;
}) {
  const { colors } = useAppTheme();
  return (
    <View style={[styles.cell, { backgroundColor: colors.inverseRaised }]}>
      <View style={styles.cellHead}>
        <View style={[styles.dot, { backgroundColor: dotBg }]}>
          <Icon size={13} color={dotFg} strokeWidth={2.75} />
        </View>
        <AppText variant="caption" style={{ color: colors.onInverseMuted }}>
          {label}
        </AppText>
      </View>
      <AppText variant="amount" style={{ color: colors.onInverse }} numberOfLines={1} adjustsFontSizeToFit>
        {value >= 100_000_000 ? rupiahShort(value) : rupiah(value)}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: radius.lg, padding: space[6] },
  trendRow: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', marginTop: space[3] },
  chip: { height: 28, paddingHorizontal: 10, borderRadius: radius.pill, justifyContent: 'center' },
  bars: { flexDirection: 'row', alignItems: 'flex-end', gap: 5, height: 32 },
  bar: { width: 8, borderRadius: 4 },
  split: { flexDirection: 'row', gap: space[2], marginTop: space[5] },
  cell: { flex: 1, borderRadius: radius.md, paddingVertical: space[3], paddingHorizontal: space[4], gap: 6 },
  cellHead: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dot: { width: 22, height: 22, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
});
