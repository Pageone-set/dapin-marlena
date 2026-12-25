import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { formatDate, loanStatus, paidInstallments, remaining, rupiah, statusLabel, totalDue } from '../data/format';
import type { Loan } from '../data/types';
import { radius, space } from '../theme/tokens';
import { AppText } from './AppText';
import { Avatar } from './Avatar';
import { Card } from './Card';
import { StatusBadge } from './StatusBadge';

function meta(loan: Loan): string {
  if (loanStatus(loan) === 'paid') return `Pinjam ${formatDate(loan.date, true)}`;
  if (loan.plan) return `Cicilan ${paidInstallments(loan)}/${loan.plan.count}`;
  if (loan.dueDate) return formatDate(loan.dueDate, true);
  if (loan.payments.length) return `${loan.payments.length}× bayar`;
  return `Pinjam ${formatDate(loan.date, true)}`;
}

export function LoanCard({ loan }: { loan: Loan }) {
  const left = remaining(loan);
  const dirLabel = loan.direction === 'lent' ? 'Piutang' : 'Utang';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${dirLabel} ${loan.contactName}, sisa ${rupiah(left)}, ${statusLabel(loan)}`}
      onPress={() => router.push({ pathname: '/loan/[id]', params: { id: loan.id } })}
      style={({ pressed }) => ({ transform: [{ scale: pressed ? 0.98 : 1 }] })}
    >
      <Card style={styles.row}>
        <Avatar name={loan.contactName} direction={loan.direction} />
        <View style={styles.main}>
          <View style={styles.line}>
            <AppText variant="subtitle" numberOfLines={1} style={styles.name}>
              {loan.contactName}
            </AppText>
            <AppText variant="amount" color={loan.direction}>
              {loan.direction === 'lent' ? '+' : '−'}
              {rupiah(left || totalDue(loan))}
            </AppText>
          </View>
          <View style={styles.line}>
            <StatusBadge loan={loan} />
            <AppText variant="caption" color="inkMuted" numberOfLines={1} style={styles.meta}>
              {meta(loan)}
            </AppText>
          </View>
        </View>
      </Card>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space[3], minHeight: 76, padding: space[4], borderRadius: radius.md },
  main: { flex: 1, minWidth: 0, gap: 6 },
  line: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space[2] },
  name: { flex: 1, minWidth: 0 },
  meta: { flexShrink: 1, textAlign: 'right' },
});
