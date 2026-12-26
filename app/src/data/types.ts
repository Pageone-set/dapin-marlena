/** lent = saya meminjamkan (piutang), borrowed = saya meminjam (utang). */
export type Direction = 'lent' | 'borrowed';

export type Payment = {
  id: string;
  amount: number;
  /** yyyy-mm-dd */
  date: string;
  note?: string;
  /** Nama file foto bukti (screenshot transfer) di folder `proofs/`; lihat data/proofs.ts. */
  proof?: string;
};

/** Seberapa sering cicilan jatuh tempo. */
export type Interval = 'week' | 'twoWeeks' | 'month';

/**
 * Rencana cicilan. Total yang harus kembali = amount × count, boleh lebih besar dari pokok
 * (selisihnya jasa/bunga yang disepakati). Mis. pinjam 500.000, cicilan 150.000 × 4 minggu.
 */
export type InstallmentPlan = {
  amount: number;
  count: number;
  interval: Interval;
  /** yyyy-mm-dd, jatuh tempo cicilan ke-1. */
  firstDue: string;
};

export type Loan = {
  id: string;
  direction: Direction;
  contactName: string;
  principal: number;
  /** yyyy-mm-dd */
  date: string;
  /** yyyy-mm-dd */
  dueDate?: string;
  /** Bila ada, jadwal cicilan menggantikan dueDate. */
  plan?: InstallmentPlan;
  note?: string;
  payments: Payment[];
  /** Diisi saat ditandai lunas manual walau sisa > 0 (mis. diikhlaskan). */
  settledAt?: string;
  createdAt: string;
  updatedAt: string;
};

/** Jenis dokumen identitas peminjam. */
export type IdType = 'ktp' | 'sim' | 'passport' | 'other';

/**
 * Data kontak peminjam, dikunci dengan nama kontak (contactName yang di-trim).
 * Satu orang bisa punya beberapa nomor telepon.
 */
export type ContactInfo = {
  phones: string[];
  idType?: IdType;
  idNumber?: string;
  /** Nama file foto dokumen identitas di folder `proofs/`; lihat data/proofs.ts. */
  idPhoto?: string;
  updatedAt: string;
};

export type Meta = {
  lastBackupAt?: string;
  lastBackupError?: string;
  autoBackup: boolean;
  /** Layar Sambutan sudah dilewati. */
  onboarded?: boolean;
};

/**
 * schema 2 menambah `contacts`. Backup schema 1 dimigrasi di parseDatabase.
 */
export type Database = {
  schema: 2;
  loans: Loan[];
  contacts: Record<string, ContactInfo>;
  meta: Meta;
};

export type LoanStatus = 'running' | 'due' | 'late' | 'paid';

export const emptyDatabase = (): Database => ({
  schema: 2,
  loans: [],
  contacts: {},
  meta: { autoBackup: true },
});
