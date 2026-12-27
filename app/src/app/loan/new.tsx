import { router, useLocalSearchParams } from 'expo-router';
import { ChevronDown, ChevronUp, Minus, Plus, Users } from 'lucide-react-native';
import { useEffect, useMemo, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { AppText } from '../../components/AppText';
import { Button } from '../../components/Button';
import { DateField } from '../../components/DateField';
import { AppBar, Screen } from '../../components/Screen';
import { IdentityFields, PhoneFields } from '../../components/ContactFields';
import { SegmentedControl } from '../../components/SegmentedControl';
import { MoneyField, TextField } from '../../components/TextField';
import {
  addDays,
  addInterval,
  addMonths,
  DEFAULT_COUNT,
  DEFAULT_FEE_PERCENT,
  feePercentOf,
  formatDate,
  INTERVAL_LABEL,
  INTERVAL_UNIT,
  MAX_FEE_PERCENT,
  rupiah,
  suggestInstallment,
  todayISO,
} from '../../data/format';
import { useLoan, useStore } from '../../data/store';
import { draftErrors, draftFrom, draftToInfo, mergeContact, type ContactDraft } from '../../data/contacts';
import type { Direction, Interval } from '../../data/types';
import { useAppTheme } from '../../theme/ThemeProvider';
import { radius, space, type, TOUCH } from '../../theme/tokens';

type Mode = 'once' | 'installment';
/** Langkah tombol −/+ jasa; angka lain bisa diketik langsung. */
const FEE_STEP = 5;

/** Catat pinjaman baru, atau edit bila ada ?id= */
export default function LoanForm() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const editing = useLoan(id);
  const { db, addLoan, updateLoan, saveContact } = useStore();
  const { colors } = useAppTheme();

  // Aplikasi hanya mencatat piutang; catatan lama tetap memakai arahnya sendiri.
  const direction: Direction = editing?.direction ?? 'lent';
  const [contactName, setContactName] = useState(editing?.contactName ?? '');
  const [principal, setPrincipal] = useState(editing?.principal ?? 0);
  const [date, setDate] = useState(editing?.date ?? todayISO());
  const [dueDate, setDueDate] = useState<string | undefined>(editing?.dueDate);
  const [note, setNote] = useState(editing?.note ?? '');
  const [mode, setMode] = useState<Mode>(editing ? (editing.plan ? 'installment' : 'once') : 'installment');
  const [interval, setPlanInterval] = useState<Interval>(editing?.plan?.interval ?? 'week');
  const [count, setCount] = useState(editing?.plan?.count ?? DEFAULT_COUNT);
  /** Persen jasa yang dipakai untuk menyarankan cicilan; null bila pengguna mengetik cicilan sendiri. */
  const [margin, setMargin] = useState<number | null>(editing?.plan ? null : DEFAULT_FEE_PERCENT);
  const [installment, setInstallment] = useState(editing?.plan?.amount ?? 0);
  const [firstDue, setFirstDue] = useState(editing?.plan?.firstDue ?? addDays(todayISO(), 7));
  const [firstDueTouched, setFirstDueTouched] = useState(!!editing?.plan);

  // Data kontak ikut nama: saat nama cocok dengan kontak tersimpan, draf diisi dari sana
  // selama pengguna belum mengubah draf.
  const savedContact = db.contacts[contactName.trim()];
  const [contact, setContactDraft] = useState(() => draftFrom(savedContact));
  const [contactTouched, setContactTouched] = useState(false);
  /** Nama kontak tempat draf terakhir dimuat; beda nama berarti draf digabung, bukan menimpa. */
  const [draftFor, setDraftFor] = useState(contactName.trim());
  const [showId, setShowId] = useState(!!(savedContact?.idType || savedContact?.idNumber || savedContact?.idPhoto));
  useEffect(() => {
    if (contactTouched) return;
    setContactDraft(draftFrom(savedContact));
    setDraftFor(contactName.trim());
    if (savedContact?.idType || savedContact?.idNumber || savedContact?.idPhoto) setShowId(true);
  }, [savedContact, contactTouched]);
  const editContact = (d: ContactDraft) => {
    setContactTouched(true);
    setContactDraft(d);
  };
  const contactErrors = draftErrors(contact);

  // Saran otomatis selama pengguna belum mengetik cicilan sendiri (margin != null).
  useEffect(() => {
    if (margin !== null) setInstallment(suggestInstallment(principal, count, margin));
  }, [principal, count, margin]);
  useEffect(() => {
    if (!firstDueTouched) setFirstDue(addInterval(date, interval, 1));
  }, [date, interval, firstDueTouched]);

  const planTotal = installment * count;
  const fee = planTotal - principal;
  /** Persen yang tampil: pilihan pengguna, atau hasil hitung dari cicilan yang diketik sendiri. */
  const feePercent = margin ?? Math.max(0, feePercentOf(planTotal, principal));
  const setFeePercent = (n: number) => setMargin(Math.min(MAX_FEE_PERCENT, Math.max(0, n)));
  const lastDue = addInterval(firstDue, interval, count - 1);
  const [submitted, setSubmitted] = useState(false);

  const names = useMemo(() => [...new Set(db.loans.map((l) => l.contactName))].sort(), [db.loans]);
  const suggestions = useMemo(() => {
    const q = contactName.trim().toLowerCase();
    if (!q) return [];
    return names.filter((n) => n.toLowerCase().includes(q) && n.toLowerCase() !== q).slice(0, 4);
  }, [names, contactName]);

  const paid = editing ? editing.payments.reduce((s, p) => s + p.amount, 0) : 0;
  const errors = {
    contact: !contactName.trim() ? 'Isi nama orang atau lembaga' : undefined,
    principal:
      principal <= 0
        ? 'Isi nominal lebih dari Rp 0'
        : principal < paid
          ? 'Nominal tidak boleh lebih kecil dari yang sudah dibayar'
          : undefined,
    due:
      mode === 'once' && dueDate && dueDate < date
        ? `Jatuh tempo harus setelah tanggal pinjam (${formatDate(date)})`
        : undefined,
    installment:
      mode !== 'installment'
        ? undefined
        : installment <= 0
          ? 'Isi nominal cicilan'
          : planTotal < paid
            ? `Total cicilan lebih kecil dari yang sudah dibayar (${rupiah(paid)})`
            : undefined,
    firstDue: mode === 'installment' && firstDue < date ? 'Cicilan pertama harus setelah tanggal pinjam' : undefined,
  };
  const valid =
    !errors.contact && !errors.principal && !errors.due && !errors.installment && !errors.firstDue && !contactErrors.any;

  const save = () => {
    setSubmitted(true);
    if (!valid) return;
    const input = {
      direction,
      contactName: contactName.trim(),
      principal,
      date,
      dueDate: mode === 'once' ? dueDate : undefined,
      plan: mode === 'installment' ? { amount: installment, count, interval, firstDue } : undefined,
      note: note.trim() || undefined,
    };
    const draftInfo = draftToInfo(contact);
    // Draf diisi untuk nama lain lalu nama diganti ke kontak yang sudah ada: gabungkan, jangan timpa.
    const info =
      savedContact && draftFor !== input.contactName
        ? mergeContact(savedContact, draftInfo)
        : draftInfo;
    if (info || savedContact) saveContact(input.contactName, info);
    if (editing) updateLoan(editing.id, input);
    else addLoan(input);
    router.back();
  };

  const tint = direction === 'lent' ? 'lent' : 'borrowed';

  return (
    <Screen edges={['top', 'bottom']}>
      <AppBar title={editing ? 'Ubah pinjaman' : 'Catat pinjaman'} leading="close" />
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
          <View>
            <TextField
              label={direction === 'lent' ? 'Kepada siapa' : 'Dari siapa'}
              icon={Users}
              value={contactName}
              onChangeText={setContactName}
              placeholder="Nama orang atau lembaga"
              autoCapitalize="words"
              returnKeyType="next"
              error={submitted ? errors.contact : undefined}
              help="Pilih dari saran atau ketik nama baru"
            />
            {suggestions.length > 0 && (
              <View style={styles.chips}>
                {suggestions.map((n) => (
                  <Chip key={n} label={n} onPress={() => setContactName(n)} />
                ))}
              </View>
            )}
          </View>

          <PhoneFields value={contact} onChange={editContact} errors={submitted ? contactErrors : undefined} />

          <Pressable
            accessibilityRole="button"
            accessibilityState={{ expanded: showId }}
            onPress={() => setShowId(!showId)}
            style={[styles.between, { minHeight: TOUCH }]}
          >
            <AppText variant="bodyStrong">Dokumen identitas (opsional)</AppText>
            {showId ? <ChevronUp size={20} color={colors.inkMuted} /> : <ChevronDown size={20} color={colors.inkMuted} />}
          </Pressable>
          {showId && (
            <IdentityFields
              value={contact}
              onChange={editContact}
              errors={submitted ? contactErrors : undefined}
              savedPhoto={savedContact?.idPhoto}
            />
          )}

          <MoneyField
            label="Nominal"
            value={principal}
            onChange={setPrincipal}
            tint={tint}
            autoFocus={!editing}
            error={submitted ? errors.principal : undefined}
          />

          <DateField label="Tanggal pinjam" value={date} onChange={(d) => d && setDate(d)} />

          <SegmentedControl<Mode>
            accessibilityLabel="Cara pengembalian"
            value={mode}
            onChange={setMode}
            segments={[
              { value: 'installment', label: 'Dicicil' },
              { value: 'once', label: 'Sekaligus' },
            ]}
          />

          {mode === 'installment' ? (
            <View style={[styles.plan, { backgroundColor: colors.surfaceRaised, borderColor: colors.line }]}>
              <View>
                <AppText variant="caption" color="inkMuted">
                  Frekuensi
                </AppText>
                <View style={styles.chips}>
                  {(['week', 'twoWeeks', 'month'] as Interval[]).map((iv) => (
                    <Chip key={iv} label={INTERVAL_LABEL[iv]} on={interval === iv} onPress={() => setPlanInterval(iv)} />
                  ))}
                </View>
              </View>

              <View style={styles.between}>
                <View>
                  <AppText variant="caption" color="inkMuted">
                    Berapa kali
                  </AppText>
                  <AppText variant="subtitle">
                    {count}× {INTERVAL_UNIT[interval]}
                  </AppText>
                </View>
                <View style={styles.stepper}>
                  <StepButton icon={Minus} label="Kurangi" disabled={count <= 1} onPress={() => setCount((c) => c - 1)} />
                  <AppText variant="amount" style={styles.count} accessibilityLiveRegion="polite">
                    {count}
                  </AppText>
                  <StepButton icon={Plus} label="Tambah" disabled={count >= 52} onPress={() => setCount((c) => c + 1)} />
                </View>
              </View>

              <View>
                <MoneyField
                  label={`Cicilan per ${INTERVAL_UNIT[interval]}`}
                  value={installment}
                  onChange={(v) => {
                    setMargin(null);
                    setInstallment(v);
                  }}
                  tint={tint}
                  error={submitted ? errors.installment : undefined}
                />
              </View>

              <View style={styles.between}>
                <View style={styles.flex}>
                  <AppText variant="caption" color="inkMuted">
                    Jasa
                  </AppText>
                  <AppText variant="subtitle">{feePercent === 0 ? 'Tanpa jasa' : `${feePercent}% dari pokok`}</AppText>
                </View>
                <View style={styles.stepper}>
                  <StepButton
                    icon={Minus}
                    label="Kurangi jasa"
                    disabled={feePercent <= 0}
                    onPress={() => setFeePercent(Math.ceil(feePercent / FEE_STEP) * FEE_STEP - FEE_STEP)}
                  />
                  <View style={[styles.percent, { borderColor: colors.lineStrong, backgroundColor: colors.surfaceRaised }]}>
                    <TextInput
                      accessibilityLabel="Persen jasa"
                      keyboardType="number-pad"
                      inputMode="numeric"
                      maxLength={3}
                      selectTextOnFocus
                      value={String(feePercent)}
                      onChangeText={(t) => setFeePercent(Number(t.replace(/\D/g, '')) || 0)}
                      style={[type.amount, styles.percentInput, { color: colors.ink }]}
                    />
                    <AppText variant="bodyStrong" color="inkMuted">
                      %
                    </AppText>
                  </View>
                  <StepButton
                    icon={Plus}
                    label="Tambah jasa"
                    disabled={feePercent >= MAX_FEE_PERCENT}
                    onPress={() => setFeePercent(Math.floor(feePercent / FEE_STEP) * FEE_STEP + FEE_STEP)}
                  />
                </View>
              </View>

              <DateField
                label="Cicilan pertama"
                value={firstDue}
                onChange={(d) => {
                  if (!d) return;
                  setFirstDueTouched(true);
                  setFirstDue(d);
                }}
                minimumDate={date}
                error={errors.firstDue}
              />

              {installment > 0 && principal > 0 && (
                <View
                  accessible
                  style={[styles.summary, { backgroundColor: colors.inverse }]}
                >
                  <View style={styles.between}>
                    <AppText variant="caption" style={{ color: colors.onInverseMuted }}>
                      Total kembali
                    </AppText>
                    <AppText variant="amount" style={{ color: colors.onInverse }}>
                      {rupiah(planTotal)}
                    </AppText>
                  </View>
                  <View style={styles.between}>
                    <AppText variant="caption" style={{ color: colors.onInverseMuted }}>
                      {fee >= 0 ? 'Jasa' : 'Potongan'}
                    </AppText>
                    <AppText variant="caption" style={{ color: colors.onInverse }}>
                      {rupiah(Math.abs(fee))}
                      {principal > 0 ? ` (${Math.round((Math.abs(fee) / principal) * 100)}%)` : ''}
                    </AppText>
                  </View>
                  <View style={styles.between}>
                    <AppText variant="caption" style={{ color: colors.onInverseMuted }}>
                      Selesai
                    </AppText>
                    <AppText variant="caption" style={{ color: colors.onInverse }}>
                      {formatDate(lastDue)}
                    </AppText>
                  </View>
                </View>
              )}
            </View>
          ) : (
            <View>
              <DateField
                label="Jatuh tempo"
                value={dueDate}
                onChange={setDueDate}
                optional
                placeholder="Opsional"
                minimumDate={date}
                error={errors.due}
              />
              <View style={styles.chips}>
                <Chip label="1 minggu" onPress={() => setDueDate(addDays(date, 7))} />
                <Chip label="2 minggu" onPress={() => setDueDate(addDays(date, 14))} />
                <Chip label="1 bulan" onPress={() => setDueDate(addMonths(date, 1))} />
                <Chip label="3 bulan" onPress={() => setDueDate(addMonths(date, 3))} />
              </View>
            </View>
          )}

          <TextField
            label="Catatan (opsional)"
            value={note}
            onChangeText={setNote}
            placeholder="Mis. untuk biaya sekolah"
            multiline
          />
        </ScrollView>
        <View style={[styles.footer, { backgroundColor: colors.surfaceRaised, borderTopColor: colors.line }]}>
          <Button label={editing ? 'Simpan perubahan' : 'Simpan'} onPress={save} block />
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}

function Chip({ label, onPress, on }: { label: string; onPress: () => void; on?: boolean }) {
  const { colors } = useAppTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={on === undefined ? undefined : { selected: on }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        on
          ? { backgroundColor: colors.inverse, borderColor: colors.inverse }
          : { backgroundColor: colors.surfaceRaised, borderColor: colors.line },
        { opacity: pressed ? 0.7 : 1 },
      ]}
    >
      <AppText variant="caption" style={{ color: on ? colors.onInverse : colors.ink, fontSize: 14 }}>
        {label}
      </AppText>
    </Pressable>
  );
}

function StepButton({
  icon: Icon,
  label,
  onPress,
  disabled,
}: {
  icon: typeof Plus;
  label: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  const { colors } = useAppTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[styles.step, { backgroundColor: colors.surfaceSunken, opacity: disabled ? 0.4 : 1 }]}
    >
      <Icon size={20} color={colors.ink} strokeWidth={2.25} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  body: { padding: space[5], gap: space[4], paddingBottom: space[8] },
  plan: { borderWidth: 1, borderRadius: radius.lg, padding: space[4], gap: space[4] },
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space[3] },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: space[2] },
  step: { width: TOUCH, height: TOUCH, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  count: { minWidth: 28, textAlign: 'center' },
  percent: {
    minHeight: TOUCH,
    minWidth: TOUCH + space[6],
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: space[2],
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  percentInput: { minWidth: space[8], textAlign: 'right', paddingVertical: 0 },
  summary: { borderRadius: radius.md, padding: space[4], gap: space[2] },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space[2], marginTop: space[2] },
  chip: {
    minHeight: 36,
    paddingHorizontal: space[4],
    borderRadius: radius.pill,
    borderWidth: 1,
    justifyContent: 'center',
  },
  footer: { padding: space[4], borderTopWidth: StyleSheet.hairlineWidth },
});
