import { ChartPie } from 'lucide-react-native';
import { useMemo } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { TAB_BAR_SPACE } from '../../components/FloatingTabBar';
import { AppText } from '../../components/AppText';
import { Card } from '../../components/Card';
import { EmptyState } from '../../components/EmptyState';
import { AppBar, Screen } from '../../components/Screen';
import { feeAmount, loanStatus, paidAmount, receivables, remaining, rupiah, totalDue } from '../../data/format';
import { useStore } from '../../data/store';
import type { Loan, LoanStatus } from '../../data/types';
import { useAppTheme } from '../../theme/ThemeProvider';
import { radius, space } from '../../theme/tokens';

type Stats = { total: number; returned: number; outstanding: number; fee: number; count: Record<LoanStatus, number> };

function stats(loans: Loan[]): Stats {
  const s: Stats = { total: 0, returned: 0, outstanding: 0, fee: 0, count: { running: 0, due: 0, late: 0, paid: 0 } };
  for (const l of loans) {
    s.fee += feeAmount(l);
    s.total += totalDue(l);
    s.returned += Math.min(totalDue(l), paidAmount(l));
    s.outstanding += remaining(l);
    s.count[loanStatus(l)] += 1;
  }
  return s;
}

export default function Reports() {
  const { db } = useStore();
  const loans = useMemo(() => receivables(db.loans), [db.loans]);
  const lent = useMemo(() => stats(loans), [loans]);

  return (
    <Screen>
      <AppBar title="Laporan" leading="none" />
      {loans.length === 0 ? (
        <EmptyState icon={ChartPie} title="Belum ada data" body="Laporan muncul setelah ada catatan pinjaman." />
      ) : (
        <ScrollView contentContainerStyle={styles.body}>
          <Section title="Piutang" subtitle="Uang yang saya pinjamkan" s={lent} />
        </ScrollView>
      )}
    </Screen>
  );
}

function Section({ title, subtitle, s }: { title: string; subtitle: string; s: Stats }) {
  const { colors } = useAppTheme();
  const pct = s.total ? s.returned / s.total : 0;
  return (
    <Card style={{ gap: space[3] }}>
      <View>
        <AppText variant="subtitle" accessibilityRole="header">
          {title}
        </AppText>
        <AppText variant="caption" color="inkMuted">
          {subtitle}
        </AppText>
      </View>
      <View>
        <AppText variant="overline" color="inkMuted">
          Belum kembali
        </AppText>
        <AppText variant="amountLg" color="lent">
          {rupiah(s.outstanding)}
        </AppText>
      </View>
      <View
        accessibilityRole="progressbar"
        accessibilityLabel={`${Math.round(pct * 100)} persen sudah kembali`}
        style={[styles.track, { backgroundColor: colors.surfaceSunken }]}
      >
        <View style={{ width: `${pct * 100}%`, backgroundColor: colors.lent, height: '100%', borderRadius: radius.pill }} />
      </View>
      <View style={styles.grid}>
        <Stat label="Total dicatat" value={rupiah(s.total)} />
        <Stat label="Sudah kembali" value={rupiah(s.returned)} />
        <Stat label="Jasa" value={rupiah(s.fee)} />
      </View>
      <View style={styles.grid}>
        <Stat label="Terlambat" value={String(s.count.late)} color={s.count.late ? 'danger' : undefined} />
        <Stat label="Jatuh tempo" value={String(s.count.due)} color={undefined} />
        <Stat label="Berjalan" value={String(s.count.running)} />
        <Stat label="Lunas" value={String(s.count.paid)} color={s.count.paid ? 'success' : undefined} />
      </View>
    </Card>
  );
}

function Stat({ label, value, color }: { label: string; value: string; color?: 'danger' | 'success' }) {
  return (
    <View style={styles.stat}>
      <AppText variant="caption" color="inkMuted">
        {label}
      </AppText>
      <AppText variant="amount" color={color ?? 'ink'}>
        {value}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  body: { padding: space[5], gap: space[4], paddingBottom: TAB_BAR_SPACE + space[8] },
  track: { height: 8, borderRadius: radius.pill, overflow: 'hidden' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', rowGap: space[3] },
  stat: { flexGrow: 1, flexBasis: '25%', minWidth: 72 },
});
