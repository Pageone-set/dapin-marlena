import { router, useLocalSearchParams } from 'expo-router';
import { Check, CircleCheck, EllipsisVertical, ImagePlus, Pencil, Receipt, RotateCcw, Send, Trash2 } from 'lucide-react-native';
import { useState } from 'react';
import { Alert, Image, Modal, Pressable, ScrollView, Share, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from '../../components/AppText';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { ContactCard, openWhatsApp } from '../../components/ContactCard';
import { PaymentSheet } from '../../components/PaymentSheet';
import { ProofViewer } from '../../components/ProofViewer';
import { AppBar, Screen } from '../../components/Screen';
import { DirectionBadge, StatusBadge } from '../../components/StatusBadge';
import {
  daysBetween,
  formatDate,
  INTERVAL_LABEL,
  type Installment,
  loanStatus,
  nextInstallment,
  paidAmount,
  paidInstallments,
  remaining,
  rupiah,
  schedule,
  todayISO,
  totalDue,
} from '../../data/format';
import { pickProof, proofUri } from '../../data/proofs';
import { useContact, useLoan, useStore } from '../../data/store';
import type { Payment } from '../../data/types';
import { useAppTheme } from '../../theme/ThemeProvider';
import { radius, shadow, space, TOUCH } from '../../theme/tokens';

export default function LoanDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const loan = useLoan(id);
  const { addPayment, deletePayment, deleteLoan, setSettled, setPaymentProof } = useStore();
  const { colors } = useAppTheme();
  const insets = useSafeAreaInsets();
  const [sheet, setSheet] = useState(false);
  const [menu, setMenu] = useState(false);
  const [viewing, setViewing] = useState<string | null>(null);
  const [viewingId, setViewingId] = useState(false);
  const contact = useContact(loan?.contactName);

  if (!loan) {
    return (
      <Screen>
        <AppBar title="Pinjaman" />
        <AppText variant="body" color="inkMuted" style={{ padding: space[4] }}>
          Catatan ini sudah dihapus.
        </AppText>
      </Screen>
    );
  }

  const left = remaining(loan);
  const paid = paidAmount(loan);
  const status = loanStatus(loan);
  const lent = loan.direction === 'lent';
  const tint = lent ? 'lent' : 'borrowed';
  const total = totalDue(loan);
  const progress = total ? Math.min(1, paid / total) : 0;
  const plan = loan.plan;
  const rows = schedule(loan);
  const next = nextInstallment(loan);

  const remind = () => {
    let msg: string;
    if (plan && next) {
      const owe = next.amount - next.paid;
      msg = lent
        ? `Halo ${loan.contactName}, sekadar mengingatkan cicilan ke-${next.no} sebesar ${rupiah(owe)} jatuh tempo ${formatDate(next.date)}. Sisa seluruhnya ${rupiah(left)}. Terima kasih.`
        : `Halo ${loan.contactName}, saya catat cicilan ke-${next.no} saya ${rupiah(owe)} jatuh tempo ${formatDate(next.date)}. Akan saya bayar, terima kasih.`;
    } else {
      const due = loan.dueDate ? ` yang jatuh tempo ${formatDate(loan.dueDate)}` : '';
      msg = lent
        ? `Halo ${loan.contactName}, sekadar mengingatkan pinjaman sebesar ${rupiah(left)}${due}. Terima kasih.`
        : `Halo ${loan.contactName}, saya catat sisa pinjaman saya ${rupiah(left)}${due}. Akan saya selesaikan, terima kasih.`;
    }
    // Ada nomor: langsung ke WhatsApp nomor pertama. Tidak ada: lembar bagikan biasa.
    if (contact?.phones[0]) openWhatsApp(contact.phones[0], msg);
    else Share.share({ message: msg });
  };

  const confirmDelete = () => {
    setMenu(false);
    Alert.alert('Hapus catatan?', `Pinjaman ${loan.contactName} dan ${loan.payments.length} riwayat pembayaran akan dihapus dari HP ini.`, [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Hapus',
        style: 'destructive',
        onPress: () => {
          router.back();
          deleteLoan(loan.id);
        },
      },
    ]);
  };

  const attachProof = async (pid: string) => {
    try {
      const name = await pickProof();
      if (name) setPaymentProof(loan.id, pid, name);
    } catch {
      Alert.alert('Foto tidak bisa dibuka', 'Coba pilih gambar lain dari galeri.');
    }
  };

  const openPayment = (p: Payment) => (p.proof ? setViewing(p.id) : attachProof(p.id));
  const viewed = loan.payments.find((p) => p.id === viewing) ?? null;

  const confirmDeletePayment = (pid: string, amount: number) =>
    Alert.alert('Hapus pembayaran?', `Pembayaran ${rupiah(amount)} akan dihapus dan sisa dihitung ulang.`, [
      { text: 'Batal', style: 'cancel' },
      { text: 'Hapus', style: 'destructive', onPress: () => deletePayment(loan.id, pid) },
    ]);

  return (
    <Screen edges={['top']}>
      <AppBar
        title={loan.contactName}
        actions={[{ icon: EllipsisVertical, label: 'Menu lainnya', onPress: () => setMenu(true) }]}
      />
      <ScrollView contentContainerStyle={styles.body}>
        <Card>
          <View style={styles.between}>
            <DirectionBadge direction={loan.direction} />
            <StatusBadge loan={loan} />
          </View>
          <AppText variant="caption" color="inkMuted" style={{ marginTop: space[3] }}>
            {status === 'paid' ? 'Total pinjaman' : 'Sisa'}
          </AppText>
          <AppText variant="amountLg" color={tint}>
            {rupiah(status === 'paid' ? total : left)}
          </AppText>
          <View
            accessibilityRole="progressbar"
            accessibilityValue={{ min: 0, max: 100, now: Math.round(progress * 100) }}
            style={[styles.track, { backgroundColor: colors.surfaceSunken }]}
          >
            <View style={[styles.fill, { width: `${progress * 100}%`, backgroundColor: colors[tint] }]} />
          </View>
          <AppText variant="caption" color="inkMuted" style={styles.tnum}>
            {rupiah(paid)} dari {rupiah(total)} sudah {lent ? 'kembali' : 'dibayar'}
            {plan ? ` · cicilan ${paidInstallments(loan)}/${plan.count}` : ''}
          </AppText>
        </Card>

        <ContactCard name={loan.contactName} info={contact} onViewId={() => setViewingId(true)} />

        <Card style={styles.kvCard}>
          <KV label="Tanggal pinjam" value={formatDate(loan.date)} />
          {plan ? (
            <>
              <KV label="Pokok pinjaman" value={rupiah(loan.principal)} />
              <KV
                label={total >= loan.principal ? 'Jasa' : 'Potongan'}
                value={`${rupiah(Math.abs(total - loan.principal))} (${Math.round((Math.abs(total - loan.principal) / loan.principal) * 100)}%)`}
              />
              <KV label="Cicilan" value={`${rupiah(plan.amount)} × ${plan.count} · ${INTERVAL_LABEL[plan.interval].toLowerCase()}`} />
            </>
          ) : (
            <KV label="Jatuh tempo" value={loan.dueDate ? formatDate(loan.dueDate) : '—'} />
          )}
          {loan.note ? <KV label="Catatan" value={loan.note} /> : null}
          {loan.settledAt && left === 0 && paid < total ? (
            <KV label="Ditandai lunas" value={formatDate(loan.settledAt.slice(0, 10))} last />
          ) : null}
        </Card>

        {plan ? (
          <>
            <AppText variant="subtitle" accessibilityRole="header" style={{ marginTop: space[3] }}>
              Jadwal cicilan
            </AppText>
            <Card style={styles.kvCard}>
              {rows.map((r, i) => (
                <ScheduleRow key={r.no} row={r} last={i === rows.length - 1} />
              ))}
            </Card>
          </>
        ) : null}

        <AppText variant="subtitle" accessibilityRole="header" style={{ marginTop: space[3] }}>
          Riwayat pembayaran
        </AppText>
        {loan.payments.length === 0 ? (
          <AppText variant="body" color="inkMuted">
            Belum ada pembayaran.
          </AppText>
        ) : (
          loan.payments.map((p) => (
            <Pressable
              key={p.id}
              onPress={() => openPayment(p)}
              onLongPress={() => confirmDeletePayment(p.id, p.amount)}
              accessibilityRole="button"
              accessibilityLabel={`${p.note || 'Pembayaran'} ${rupiah(p.amount)}, ${formatDate(p.date)}${p.proof ? ', ada bukti' : ''}`}
              accessibilityHint={p.proof ? 'Ketuk untuk melihat bukti, tekan lama untuk menghapus' : 'Ketuk untuk melampirkan bukti, tekan lama untuk menghapus'}
              style={[styles.payRow, { borderBottomColor: colors.line }]}
            >
              {p.proof ? (
                <Image source={{ uri: proofUri(p.proof) }} style={[styles.payThumb, { backgroundColor: colors.surfaceSunken }]} />
              ) : (
                <Receipt size={20} color={colors[tint]} />
              )}
              <View style={styles.flex}>
                <AppText variant="body">{p.note || 'Pembayaran'}</AppText>
                <AppText variant="caption" color="inkMuted">
                  {formatDate(p.date)}
                  {p.proof ? ' · Ada bukti' : ''}
                </AppText>
              </View>
              <AppText variant="amount">{rupiah(p.amount)}</AppText>
              {!p.proof && <ImagePlus size={20} color={colors.inkMuted} />}
            </Pressable>
          ))
        )}
      </ScrollView>

      <View
        style={[
          styles.actions,
          { backgroundColor: colors.surfaceRaised, borderTopColor: colors.line, paddingBottom: space[4] + insets.bottom },
        ]}
      >
        <Button variant="secondary" icon={Send} accessibilityLabel="Ingatkan lewat pesan" onPress={remind} />
        {status === 'paid' ? (
          <View style={[styles.paid, { backgroundColor: colors.successSoft }]}>
            <CircleCheck size={20} color={colors.success} />
            <AppText variant="bodyStrong" color="success">
              Lunas
            </AppText>
          </View>
        ) : (
          <Button
            label={plan && next ? `Bayar cicilan ke-${next.no}` : 'Catat pembayaran'}
            icon={Receipt}
            onPress={() => setSheet(true)}
            style={styles.flex}
          />
        )}
      </View>

      <PaymentSheet
        visible={sheet}
        remaining={left}
        installment={next ? next.amount - next.paid : undefined}
        tint={tint}
        minDate={loan.date}
        onClose={() => setSheet(false)}
        onSave={(p) => {
          addPayment(loan.id, p);
          setSheet(false);
        }}
      />

      <ProofViewer
        image={viewingId ? contact?.idPhoto : null}
        title="Dokumen identitas"
        subtitle={loan.contactName}
        onClose={() => setViewingId(false)}
      />

      <ProofViewer
        image={viewed?.proof}
        title="Bukti pembayaran"
        subtitle={viewed ? `${rupiah(viewed.amount)} · ${formatDate(viewed.date)}` : undefined}
        onClose={() => setViewing(null)}
        onReplace={() => viewed && attachProof(viewed.id)}
        onRemove={() =>
          viewed &&
          Alert.alert('Hapus bukti?', 'Foto bukti dihapus dari HP ini. Pembayarannya tetap tercatat.', [
            { text: 'Batal', style: 'cancel' },
            {
              text: 'Hapus',
              style: 'destructive',
              onPress: () => {
                setPaymentProof(loan.id, viewed.id, undefined);
                setViewing(null);
              },
            },
          ])
        }
      />

      <Modal visible={menu} transparent animationType="fade" onRequestClose={() => setMenu(false)}>
        <Pressable style={[StyleSheet.absoluteFill, { backgroundColor: colors.scrim }]} onPress={() => setMenu(false)} />
        <View style={[styles.menu, shadow[2], { backgroundColor: colors.surfaceRaised, top: insets.top + 56 }]}>
          <MenuItem icon={Pencil} label="Ubah" onPress={() => { setMenu(false); router.push({ pathname: '/loan/new', params: { id: loan.id } }); }} />
          {status === 'paid' && loan.settledAt ? (
            <MenuItem icon={RotateCcw} label="Batalkan lunas" onPress={() => { setMenu(false); setSettled(loan.id, false); }} />
          ) : status !== 'paid' ? (
            <MenuItem icon={CircleCheck} label="Tandai lunas" onPress={() => { setMenu(false); setSettled(loan.id, true); }} />
          ) : null}
          <MenuItem icon={Trash2} label="Hapus" danger onPress={confirmDelete} />
        </View>
      </Modal>
    </Screen>
  );
}

function ScheduleRow({ row, last }: { row: Installment; last: boolean }) {
  const { colors } = useAppTheme();
  const d = daysBetween(todayISO(), row.date);
  const map = {
    paid: { bg: colors.successSoft, fg: colors.success, text: 'Lunas' },
    partial: { bg: colors.inverse, fg: colors.onInverse, text: `Kurang ${rupiah(row.amount - row.paid)}` },
    late: { bg: colors.dangerSoft, fg: colors.danger, text: `Terlambat ${-d} hari` },
    due: {
      bg: colors.inverse,
      fg: colors.onInverse,
      text: d === 0 ? 'Hari ini' : d === 1 ? 'Besok' : `${d} hari lagi`,
    },
    upcoming: { bg: colors.surfaceSunken, fg: colors.inkMuted, text: formatDate(row.date, true) },
  } as const;
  const m = map[row.state];
  return (
    <View
      accessible
      accessibilityLabel={`Cicilan ke-${row.no}, ${rupiah(row.amount)}, ${formatDate(row.date)}, ${m.text}`}
      style={[styles.kv, styles.schedRow, !last && { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.line }]}
    >
      <View style={[styles.no, { backgroundColor: row.state === 'paid' ? colors.successSoft : colors.surfaceSunken }]}>
        {row.state === 'paid' ? (
          <Check size={16} color={colors.success} strokeWidth={2.75} />
        ) : (
          <AppText variant="caption">{row.no}</AppText>
        )}
      </View>
      <View style={styles.flex}>
        <AppText variant="bodyStrong" style={styles.tnum}>
          {rupiah(row.amount)}
        </AppText>
        <AppText variant="caption" color="inkMuted">
          {formatDate(row.date)}
        </AppText>
      </View>
      <View style={[styles.pill, { backgroundColor: m.bg }]}>
        <AppText variant="overline" style={{ color: m.fg, letterSpacing: 0.44 }}>
          {m.text}
        </AppText>
      </View>
    </View>
  );
}

function KV({ label, value, last }: { label: string; value: string; last?: boolean }) {
  const { colors } = useAppTheme();
  return (
    <View style={[styles.kv, !last && { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.line }]}>
      <AppText variant="body" color="inkMuted">
        {label}
      </AppText>
      <AppText variant="body" style={styles.kvValue}>
        {value}
      </AppText>
    </View>
  );
}

function MenuItem({ icon: Icon, label, onPress, danger }: { icon: typeof Pencil; label: string; onPress: () => void; danger?: boolean }) {
  const { colors } = useAppTheme();
  const c = danger ? colors.danger : colors.ink;
  return (
    <Pressable accessibilityRole="menuitem" onPress={onPress} style={({ pressed }) => [styles.menuItem, pressed && { backgroundColor: colors.surfaceSunken }]}>
      <Icon size={20} color={c} />
      <AppText variant="body" style={{ color: c }}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  body: { padding: space[4], gap: space[3], paddingBottom: space[8] },
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: space[2] },
  track: { height: 8, borderRadius: radius.pill, overflow: 'hidden', marginVertical: space[2] },
  fill: { height: '100%', borderRadius: radius.pill },
  tnum: { fontVariant: ['tabular-nums'] },
  kvCard: { paddingVertical: 0 },
  kv: { flexDirection: 'row', justifyContent: 'space-between', gap: space[4], paddingVertical: space[3] },
  kvValue: { flexShrink: 1, textAlign: 'right' },
  schedRow: { alignItems: 'center' },
  no: { width: 32, height: 32, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  pill: { minHeight: 24, paddingHorizontal: space[2], borderRadius: radius.sm, justifyContent: 'center' },
  payThumb: { width: space[8], height: space[8], borderRadius: radius.sm },
  payRow: { flexDirection: 'row', alignItems: 'center', gap: space[3], minHeight: 56, borderBottomWidth: StyleSheet.hairlineWidth },
  actions: { flexDirection: 'row', gap: space[3], padding: space[4], borderTopWidth: StyleSheet.hairlineWidth },
  paid: { flex: 1, minHeight: TOUCH, borderRadius: radius.md, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space[2] },
  menu: { position: 'absolute', right: space[2], minWidth: 200, borderRadius: radius.md, paddingVertical: space[1] },
  menuItem: { flexDirection: 'row', alignItems: 'center', gap: space[3], minHeight: TOUCH, paddingHorizontal: space[4] },
});
