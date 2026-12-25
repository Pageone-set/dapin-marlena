import { router } from 'expo-router';
import { ChevronDown, ChevronUp, Users } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';
import { TAB_BAR_SPACE } from '../../components/FloatingTabBar';
import { AppText } from '../../components/AppText';
import { Avatar } from '../../components/Avatar';
import { Card } from '../../components/Card';
import { EmptyState } from '../../components/EmptyState';
import { Fab } from '../../components/Fab';
import { LoanCard } from '../../components/LoanCard';
import { AppBar, Screen } from '../../components/Screen';
import { remaining, rupiah, sortLoans } from '../../data/format';
import { useStore } from '../../data/store';
import type { Loan } from '../../data/types';
import { useAppTheme } from '../../theme/ThemeProvider';
import { space } from '../../theme/tokens';

type Group = { name: string; loans: Loan[]; net: number; active: number };

export default function Contacts() {
  const { db } = useStore();
  const { colors } = useAppTheme();
  const [open, setOpen] = useState<string | null>(null);

  const groups = useMemo<Group[]>(() => {
    const m = new Map<string, Group>();
    for (const l of db.loans) {
      const key = l.contactName.trim();
      const g = m.get(key) ?? { name: key, loans: [], net: 0, active: 0 };
      g.loans.push(l);
      const r = remaining(l);
      g.net += l.direction === 'lent' ? r : -r;
      if (r > 0) g.active += 1;
      m.set(key, g);
    }
    return [...m.values()].sort((a, b) => b.active - a.active || Math.abs(b.net) - Math.abs(a.net));
  }, [db.loans]);

  return (
    <Screen>
      <AppBar title="Kontak" leading="none" />
      <FlatList
        data={groups}
        keyExtractor={(g) => g.name}
        contentContainerStyle={styles.list}
        ItemSeparatorComponent={() => <View style={{ height: space[3] }} />}
        ListEmptyComponent={
          <EmptyState
            icon={Users}
            title="Belum ada kontak"
            body="Kontak muncul otomatis saat Anda mencatat pinjaman."
            actionLabel="Catat pinjaman"
            onAction={() => router.push('/loan/new')}
          />
        }
        renderItem={({ item: g }) => {
          const expanded = open === g.name;
          const Chevron = expanded ? ChevronUp : ChevronDown;
          return (
            <View style={{ gap: space[2] }}>
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ expanded }}
                accessibilityLabel={`${g.name}, ${g.net >= 0 ? 'piutang' : 'utang'} ${rupiah(Math.abs(g.net))}, ${g.active} aktif`}
                onPress={() => setOpen(expanded ? null : g.name)}
              >
                <Card style={styles.row}>
                  <Avatar name={g.name} direction={g.net < 0 ? 'borrowed' : 'lent'} />
                  <View style={styles.flex}>
                    <AppText variant="subtitle" numberOfLines={1}>
                      {g.name}
                    </AppText>
                    <AppText variant="caption" color="inkMuted">
                      {g.active ? `${g.active} aktif · ` : ''}
                      {g.loans.length} catatan
                    </AppText>
                  </View>
                  <View style={styles.end}>
                    <AppText variant="amount" color={g.net === 0 ? 'inkMuted' : g.net > 0 ? 'lent' : 'borrowed'}>
                      {g.net === 0 ? 'Impas' : rupiah(Math.abs(g.net))}
                    </AppText>
                    {g.net !== 0 && (
                      <AppText variant="caption" color="inkMuted">
                        {g.net > 0 ? 'Piutang' : 'Utang'}
                      </AppText>
                    )}
                  </View>
                  <Chevron size={20} color={colors.inkMuted} />
                </Card>
              </Pressable>
              {expanded && (
                <View style={styles.nested}>
                  {sortLoans(g.loans).map((l) => (
                    <LoanCard key={l.id} loan={l} />
                  ))}
                </View>
              )}
            </View>
          );
        }}
      />
      <Fab label="Catat" onPress={() => router.push('/loan/new')} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, minWidth: 0 },
  list: { paddingHorizontal: space[5], paddingTop: space[2], paddingBottom: TAB_BAR_SPACE + space[8] },
  row: { flexDirection: 'row', alignItems: 'center', gap: space[3] },
  end: { alignItems: 'flex-end' },
  nested: { gap: space[2], paddingLeft: space[4] },
});
