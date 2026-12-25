import { Redirect, router } from 'expo-router';
import { ArrowDownLeft, ArrowUpRight, CloudUpload, Search, Wallet } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { FlatList, Image, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { AppText } from '../../components/AppText';
import { EmptyState } from '../../components/EmptyState';
import { Fab } from '../../components/Fab';
import { TAB_BAR_SPACE } from '../../components/FloatingTabBar';
import { LoanCard } from '../../components/LoanCard';
import { IconButton, Screen } from '../../components/Screen';
import { SegmentedControl } from '../../components/SegmentedControl';
import { SummaryCard } from '../../components/SummaryCard';
import { addDays, loanStatus, relativeTime, remaining, sortLoans, todayISO } from '../../data/format';
import { useStore } from '../../data/store';
import type { Direction } from '../../data/types';
import { useAppTheme } from '../../theme/ThemeProvider';
import { palette, radius, space, type, TOUCH } from '../../theme/tokens';

type Filter = 'all' | Direction;

function greeting(): string {
  const h = new Date().getHours();
  if (h < 11) return 'Selamat pagi';
  if (h < 15) return 'Selamat siang';
  if (h < 18) return 'Selamat sore';
  return 'Selamat malam';
}

export default function Home() {
  const { db } = useStore();
  const { colors } = useAppTheme();
  const [filter, setFilter] = useState<Filter>('all');
  const [query, setQuery] = useState('');
  const [searching, setSearching] = useState(false);

  const active = useMemo(() => db.loans.filter((l) => loanStatus(l) !== 'paid'), [db.loans]);
  const totals = useMemo(
    () =>
      active.reduce(
        (t, l) => {
          if (l.direction === 'lent') t.receivable += remaining(l);
          else t.debt += remaining(l);
          return t;
        },
        { receivable: 0, debt: 0 },
      ),
    [active],
  );

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return sortLoans(
      active.filter(
        (l) =>
          (filter === 'all' || l.direction === filter) &&
          (!q || l.contactName.toLowerCase().includes(q) || l.note?.toLowerCase().includes(q)),
      ),
    );
  }, [active, filter, query]);

  const week = useMemo(() => {
    const days = Array.from({ length: 7 }, (_, i) => addDays(todayISO(), i - 6));
    return days.map((d) =>
      db.loans.reduce((sum, l) => sum + l.payments.filter((p) => p.date === d).reduce((a, p) => a + p.amount, 0), 0),
    );
  }, [db.loans]);

  if (!db.meta.onboarded && db.loans.length === 0) return <Redirect href="/welcome" />;

  const backupStale =
    db.loans.length > 0 &&
    (!db.meta.lastBackupAt ||
      !!db.meta.lastBackupError ||
      Date.now() - new Date(db.meta.lastBackupAt).getTime() > 7 * 86_400_000);

  const header = (
    <View style={styles.headerWrap}>
      <SummaryCard receivable={totals.receivable} debt={totals.debt} activeCount={active.length} week={week} />
      {backupStale && (
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push('/backup')}
          style={[styles.banner, { backgroundColor: colors.surfaceRaised, borderColor: colors.line }]}
        >
          <CloudUpload size={20} color={db.meta.lastBackupError ? colors.danger : colors.primaryText} />
          <AppText variant="caption" style={styles.flex}>
            {db.meta.lastBackupError
              ? 'Backup terakhir gagal'
              : db.meta.lastBackupAt
                ? `Backup terakhir ${relativeTime(db.meta.lastBackupAt)}`
                : 'Data belum pernah dicadangkan'}
          </AppText>
          <AppText variant="bodyStrong" color="primaryText">
            Cadangkan
          </AppText>
        </Pressable>
      )}
      <SegmentedControl<Filter>
        accessibilityLabel="Filter pinjaman"
        value={filter}
        onChange={setFilter}
        segments={[
          { value: 'all', label: 'Semua' },
          { value: 'lent', label: 'Piutang', icon: ArrowDownLeft },
          { value: 'borrowed', label: 'Utang', icon: ArrowUpRight },
        ]}
      />
    </View>
  );

  return (
    <Screen>
      <View style={styles.appbar}>
        {searching ? (
          <View style={[styles.search, { backgroundColor: colors.surfaceRaised, borderColor: colors.ink }]}>
            <Search size={20} color={colors.inkMuted} />
            <TextInput
              autoFocus
              value={query}
              onChangeText={setQuery}
              placeholder="Cari nama atau catatan"
              placeholderTextColor={colors.inkMuted}
              accessibilityLabel="Cari pinjaman"
              style={[type.body, styles.flex, { color: colors.ink }]}
            />
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                setQuery('');
                setSearching(false);
              }}
            >
              <AppText variant="bodyStrong" color="primaryText">
                Batal
              </AppText>
            </Pressable>
          </View>
        ) : (
          <>
            <View style={styles.logo}>
              <Image source={require('../../../assets/logo-mark.png')} style={styles.logoImg} resizeMode="contain" />
            </View>
            <View style={styles.flex}>
              <AppText variant="caption" color="inkMuted">
                {greeting()}
              </AppText>
              <AppText variant="subtitle" accessibilityRole="header">
                Dapin Marlena
              </AppText>
            </View>
            <IconButton icon={Search} label="Cari" onPress={() => setSearching(true)} color={colors.ink} />
          </>
        )}
      </View>

      <FlatList
        data={list}
        keyExtractor={(l) => l.id}
        renderItem={({ item }) => <LoanCard loan={item} />}
        ListHeaderComponent={header}
        ItemSeparatorComponent={() => <View style={{ height: space[3] }} />}
        ListEmptyComponent={
          db.loans.length === 0 ? (
            <EmptyState
              icon={Wallet}
              title="Belum ada catatan"
              body="Mulai dengan mencatat pinjaman pertama. Data tersimpan di HP ini."
              actionLabel="Catat pinjaman"
              onAction={() => router.push('/loan/new')}
            />
          ) : (
            <EmptyState
              icon={Search}
              title={query ? 'Tidak ditemukan' : 'Semua beres'}
              body={query ? `Tidak ada pinjaman aktif untuk "${query}".` : 'Tidak ada pinjaman aktif di kategori ini.'}
            />
          )
        }
        contentContainerStyle={styles.list}
        keyboardShouldPersistTaps="handled"
      />

      <Fab label="Catat" onPress={() => router.push('/loan/new')} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  appbar: { minHeight: 72, flexDirection: 'row', alignItems: 'center', gap: space[3], paddingLeft: space[5], paddingRight: space[3] },
  logo: { width: 40, height: 40, borderRadius: 12, backgroundColor: palette.light.surface, padding: 4 },
  logoImg: { width: '100%', height: '100%' },
  search: {
    flex: 1,
    minHeight: TOUCH,
    marginRight: space[2],
    borderWidth: 2,
    borderRadius: radius.md,
    paddingHorizontal: space[3],
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
  },
  headerWrap: { gap: space[4], marginBottom: space[4] },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
    minHeight: TOUCH,
    paddingHorizontal: space[3],
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
  },
  list: { paddingHorizontal: space[5], paddingTop: space[2], paddingBottom: TAB_BAR_SPACE + 60 + space[8] },
});
