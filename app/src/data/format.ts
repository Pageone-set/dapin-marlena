import type { IdType, InstallmentPlan, Interval, Loan, LoanStatus } from './types';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

/** 1250000 → "1.250.000" (tanpa desimal, pemisah titik). */
export function groupThousands(n: number): string {
  const s = Math.round(Math.abs(n)).toString();
  return s.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

/** 1250000 → "Rp 1.250.000"; -5000 → "−Rp 5.000". */
export function rupiah(n: number): string {
  return `${n < 0 ? '−' : ''}Rp ${groupThousands(n)}`;
}

/** Ringkas untuk ruang sempit: "Rp 1,2 jt", "Rp 850 rb". */
export function rupiahShort(n: number): string {
  const a = Math.abs(n);
  const sign = n < 0 ? '−' : '';
  if (a >= 1_000_000_000) return `${sign}Rp ${trim(a / 1_000_000_000)} M`;
  if (a >= 1_000_000) return `${sign}Rp ${trim(a / 1_000_000)} jt`;
  if (a >= 10_000) return `${sign}Rp ${Math.round(a / 1000)} rb`;
  return rupiah(n);
}
const trim = (x: number) => (Math.round(x * 100) / 100).toString().replace('.', ',');

/** "1.250.000" / "1250000" → 1250000 */
export function parseRupiah(s: string): number {
  const digits = s.replace(/\D/g, '');
  return digits ? Number(digits) : 0;
}

export function todayISO(d = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function isoToDate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

/** "2026-12-28" → "28 Des 2026"; tahun dihilangkan bila tahun ini dan short=true. */
export function formatDate(iso: string, short = false): string {
  const d = isoToDate(iso);
  const sameYear = d.getFullYear() === new Date().getFullYear();
  return `${d.getDate()} ${MONTHS[d.getMonth()]}${short && sameYear ? '' : ` ${d.getFullYear()}`}`;
}

export function daysBetween(fromISO: string, toISO: string): number {
  const ms = isoToDate(toISO).getTime() - isoToDate(fromISO).getTime();
  return Math.round(ms / 86_400_000);
}

export function addDays(iso: string, days: number): string {
  const d = isoToDate(iso);
  d.setDate(d.getDate() + days);
  return todayISO(d);
}

export function addMonths(iso: string, months: number): string {
  const d = isoToDate(iso);
  d.setMonth(d.getMonth() + months);
  return todayISO(d);
}

export function paidAmount(loan: Loan): number {
  return loan.payments.reduce((s, p) => s + p.amount, 0);
}

/** Total yang harus kembali: pokok, atau cicilan × kali bila ada rencana cicilan. */
export function totalDue(loan: Loan): number {
  return loan.plan ? loan.plan.amount * loan.plan.count : loan.principal;
}

export function remaining(loan: Loan): number {
  if (loan.settledAt) return 0;
  return Math.max(0, totalDue(loan) - paidAmount(loan));
}

/* ---------- cicilan ---------- */

export const INTERVAL_LABEL: Record<Interval, string> = { week: 'Mingguan', twoWeeks: '2 mingguan', month: 'Bulanan' };
export const INTERVAL_UNIT: Record<Interval, string> = { week: 'minggu', twoWeeks: '2 minggu', month: 'bulan' };

export function addInterval(iso: string, interval: Interval, n: number): string {
  if (interval === 'week') return addDays(iso, 7 * n);
  if (interval === 'twoWeeks') return addDays(iso, 14 * n);
  return addMonths(iso, n);
}

/** Jasa default yang disarankan form, dalam persen bulat: 20%, sesuai pola 500 rb → 150 rb × 4. */
export const DEFAULT_FEE_PERCENT = 20;
export const MAX_FEE_PERCENT = 100;
export const DEFAULT_COUNT = 4;

/**
 * Saran cicilan: (pokok + jasa) / kali, dibulatkan ke atas ke ribuan. 500.000 → 150.000; 1.000.000 → 300.000.
 * Dihitung dengan bilangan bulat supaya persen seperti 15% tidak meleset karena pembulatan float.
 */
export function suggestInstallment(principal: number, count = DEFAULT_COUNT, feePercent = DEFAULT_FEE_PERCENT): number {
  if (principal <= 0 || count <= 0) return 0;
  const pct = Math.max(0, Math.round(feePercent));
  return Math.ceil((principal * (100 + pct)) / (count * 100_000)) * 1000;
}

/** Persen jasa dari total dan pokok, dibulatkan; 0 bila pokok kosong. */
export function feePercentOf(total: number, principal: number): number {
  return principal > 0 ? Math.round(((total - principal) / principal) * 100) : 0;
}

export type InstallmentState = 'paid' | 'partial' | 'late' | 'due' | 'upcoming';
export type Installment = { no: number; date: string; amount: number; paid: number; state: InstallmentState };

/** Jadwal cicilan; pembayaran dialokasikan berurutan dari cicilan ke-1. */
export function schedule(loan: Loan, today = todayISO()): Installment[] {
  const plan = loan.plan;
  if (!plan) return [];
  let pool = loan.settledAt ? Infinity : paidAmount(loan);
  let nextFound = false;
  return Array.from({ length: plan.count }, (_, i) => {
    const date = addInterval(plan.firstDue, plan.interval, i);
    const paid = Math.min(plan.amount, pool);
    pool -= paid;
    let state: InstallmentState;
    if (paid >= plan.amount) state = 'paid';
    else if (date < today) state = 'late';
    else if (!nextFound) state = paid > 0 ? 'partial' : 'due';
    else state = 'upcoming';
    if (state !== 'paid' && state !== 'late') nextFound = true;
    return { no: i + 1, date, amount: plan.amount, paid: Math.min(paid, plan.amount), state };
  });
}

/** Cicilan pertama yang belum lunas. */
export function nextInstallment(loan: Loan, today = todayISO()): Installment | undefined {
  return schedule(loan, today).find((x) => x.state !== 'paid');
}

export function paidInstallments(loan: Loan): number {
  return schedule(loan).filter((x) => x.state === 'paid').length;
}

/** Tanggal yang menentukan status: cicilan berikutnya, atau jatuh tempo biasa. */
export function effectiveDue(loan: Loan, today = todayISO()): string | undefined {
  if (loan.plan) return nextInstallment(loan, today)?.date;
  return loan.dueDate;
}

/** Aplikasi hanya mencatat piutang. Catatan utang dari backup lama tetap disimpan, tapi tidak ditampilkan. */
export function receivables(loans: Loan[]): Loan[] {
  return loans.filter((l) => l.direction === 'lent');
}

/** Jasa = total kembali − pokok (0 bila tanpa cicilan atau tanpa jasa). */
export function feeAmount(loan: Loan): number {
  return Math.max(0, totalDue(loan) - loan.principal);
}

/** Nominal yang sudah lewat tanggalnya tapi belum dibayar. */
export function overdueAmount(loan: Loan, today = todayISO()): number {
  if (remaining(loan) === 0) return 0;
  if (loan.plan) {
    return schedule(loan, today)
      .filter((i) => i.date < today)
      .reduce((sum, i) => sum + (i.amount - i.paid), 0);
  }
  return loan.dueDate && loan.dueDate < today ? remaining(loan) : 0;
}

export const DUE_SOON_DAYS = 7;
/** Cicilan mingguan: "jatuh tempo" hanya 2 hari terakhir, supaya badge tidak selalu menyala. */
export const DUE_SOON_DAYS_INSTALLMENT = 2;

export function loanStatus(loan: Loan, today = todayISO()): LoanStatus {
  if (remaining(loan) === 0) return 'paid';
  const due = effectiveDue(loan, today);
  if (!due) return 'running';
  const d = daysBetween(today, due);
  if (d < 0) return 'late';
  if (d <= (loan.plan ? DUE_SOON_DAYS_INSTALLMENT : DUE_SOON_DAYS)) return 'due';
  return 'running';
}

/** Teks untuk badge status, sesuai README design system. */
export function statusLabel(loan: Loan, today = todayISO()): string {
  const s = loanStatus(loan, today);
  if (s === 'paid') return 'Lunas';
  if (s === 'running') return 'Berjalan';
  const d = daysBetween(today, effectiveDue(loan, today)!);
  if (s === 'late') return `Terlambat ${-d} hari`;
  if (d === 0) return 'Hari ini';
  if (d === 1) return 'Besok';
  return `${d} hari lagi`;
}

const STATUS_ORDER: Record<LoanStatus, number> = { late: 0, due: 1, running: 2, paid: 3 };

/** Terlambat → jatuh tempo → berjalan → lunas; dalam grup: jatuh tempo terdekat dulu. */
export function sortLoans(loans: Loan[], today = todayISO()): Loan[] {
  return [...loans].sort((a, b) => {
    const s = STATUS_ORDER[loanStatus(a, today)] - STATUS_ORDER[loanStatus(b, today)];
    if (s !== 0) return s;
    const ad = effectiveDue(a, today) ?? '9999-12-31';
    const bd = effectiveDue(b, today) ?? '9999-12-31';
    if (ad !== bd) return ad < bd ? -1 : 1;
    return a.date < b.date ? 1 : -1;
  });
}

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  return ((parts[0][0] ?? '') + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase();
}

export function relativeTime(iso: string): string {
  const then = new Date(iso);
  const diffMin = Math.round((Date.now() - then.getTime()) / 60000);
  if (diffMin < 1) return 'baru saja';
  if (diffMin < 60) return `${diffMin} menit lalu`;
  const h = Math.round(diffMin / 60);
  if (h < 24) return `${h} jam lalu`;
  const d = Math.round(h / 24);
  return `${d} hari lalu`;
}

// ---------- Kontak: telepon dan identitas ----------

/** Hanya angka, dengan + di depan bila ada. */
export function cleanPhone(input: string): string {
  const t = input.trim();
  return (t.startsWith('+') ? '+' : '') + t.replace(/\D/g, '');
}

export function phoneError(input: string): string | undefined {
  const digits = input.replace(/\D/g, '');
  if (!digits) return undefined;
  if (digits.length < 8) return 'Nomor telepon minimal 8 angka';
  if (digits.length > 15) return 'Nomor telepon maksimal 15 angka';
  return undefined;
}

/** Nomor untuk wa.me: 0812… → 62812…, +62812… → 62812…. */
export function waNumber(phone: string): string {
  const c = cleanPhone(phone).replace(/^\+/, '');
  return c.startsWith('0') ? `62${c.slice(1)}` : c;
}

/** Tampilan 0812-3456-7890 (kelompok 4 angka setelah awalan). */
export function formatPhone(phone: string): string {
  const c = cleanPhone(phone);
  const plus = c.startsWith('+') ? '+' : '';
  const d = c.replace(/^\+/, '');
  if (d.length < 8) return c;
  const head = d.slice(0, 4);
  const rest = d.slice(4).match(/.{1,4}/g) ?? [];
  return [plus + head, ...rest].join('-');
}

export const ID_LABEL: Record<IdType, string> = { ktp: 'KTP', sim: 'SIM', passport: 'Paspor', other: 'Lainnya' };

export function idNumberError(type: IdType | undefined, value: string): string | undefined {
  const v = value.trim();
  if (!v) return undefined;
  if (type === 'ktp' && !/^\d{16}$/.test(v.replace(/\s/g, ''))) return 'NIK KTP harus 16 angka';
  if (v.length > 30) return 'Nomor identitas maksimal 30 karakter';
  return undefined;
}

/** 3201234567890001 → 3201 2345 6789 0001 untuk dibaca. */
export function formatIdNumber(value: string): string {
  const v = value.replace(/\s/g, '');
  return /^\d+$/.test(v) ? (v.match(/.{1,4}/g) ?? []).join(' ') : value.trim();
}
