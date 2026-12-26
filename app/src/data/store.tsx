import AsyncStorage from '@react-native-async-storage/async-storage';
import { randomUUID } from 'expo-crypto';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { deleteProof, pruneProofs } from './proofs';
import { emptyDatabase, type ContactInfo, type Database, type Loan, type Meta, type Payment } from './types';

const STORAGE_KEY = 'dapin:db:v1';

type Action =
  | { type: 'hydrate'; db: Database }
  | { type: 'upsertLoan'; loan: Loan }
  | { type: 'deleteLoan'; id: string }
  | { type: 'addPayment'; loanId: string; payment: Payment }
  | { type: 'deletePayment'; loanId: string; paymentId: string }
  | { type: 'setPaymentProof'; loanId: string; paymentId: string; proof: string | undefined }
  | { type: 'settle'; loanId: string; settledAt: string | undefined }
  | { type: 'setMeta'; meta: Partial<Meta> }
  | { type: 'setContact'; name: string; info: ContactInfo | undefined }
  | { type: 'replaceAll'; db: Database };

const now = () => new Date().toISOString();

function touch(loans: Loan[], id: string, f: (l: Loan) => Loan): Loan[] {
  return loans.map((l) => (l.id === id ? { ...f(l), updatedAt: now() } : l));
}

function reducer(db: Database, a: Action): Database {
  switch (a.type) {
    case 'hydrate':
    case 'replaceAll':
      return a.db;
    case 'upsertLoan': {
      const exists = db.loans.some((l) => l.id === a.loan.id);
      return {
        ...db,
        loans: exists ? db.loans.map((l) => (l.id === a.loan.id ? a.loan : l)) : [a.loan, ...db.loans],
      };
    }
    case 'deleteLoan':
      return { ...db, loans: db.loans.filter((l) => l.id !== a.id) };
    case 'addPayment':
      return {
        ...db,
        loans: touch(db.loans, a.loanId, (l) => ({
          ...l,
          payments: [a.payment, ...l.payments].sort((x, y) => (x.date < y.date ? 1 : -1)),
        })),
      };
    case 'deletePayment':
      return {
        ...db,
        loans: touch(db.loans, a.loanId, (l) => ({
          ...l,
          payments: l.payments.filter((p) => p.id !== a.paymentId),
        })),
      };
    case 'setPaymentProof':
      return {
        ...db,
        loans: touch(db.loans, a.loanId, (l) => ({
          ...l,
          payments: l.payments.map((p) => (p.id === a.paymentId ? { ...p, proof: a.proof } : p)),
        })),
      };
    case 'settle':
      return { ...db, loans: touch(db.loans, a.loanId, (l) => ({ ...l, settledAt: a.settledAt })) };
    case 'setMeta':
      return { ...db, meta: { ...db.meta, ...a.meta } };
    case 'setContact': {
      const contacts = { ...db.contacts };
      if (a.info) contacts[a.name] = a.info;
      else delete contacts[a.name];
      return { ...db, contacts };
    }
  }
}

/** Validasi ringan untuk data dari backup sebelum menimpa data lokal. Migrasi schema 1 → 2. */
export function parseDatabase(raw: unknown): Database {
  const d = raw as { schema?: number; loans?: unknown; contacts?: unknown; meta?: Partial<Meta> } | null;
  if (!d || (d.schema !== 1 && d.schema !== 2) || !Array.isArray(d.loans)) {
    throw new Error('Format backup tidak dikenali. Perbarui aplikasi lalu coba lagi.');
  }
  const loans = d.loans as Loan[];
  for (const l of loans) {
    if (typeof l.id !== 'string' || typeof l.principal !== 'number' || !Array.isArray(l.payments)) {
      throw new Error('Backup rusak: data pinjaman tidak lengkap.');
    }
  }
  // schema 1 belum punya kontak.
  const contacts = d.schema === 2 && d.contacts && typeof d.contacts === 'object' ? (d.contacts as Record<string, ContactInfo>) : {};
  for (const c of Object.values(contacts)) {
    if (!Array.isArray(c.phones)) throw new Error('Backup rusak: data kontak tidak lengkap.');
  }
  return { schema: 2, loans, contacts, meta: { autoBackup: true, ...(d.meta ?? {}) } };
}

function findPayment(db: Database, loanId: string, paymentId: string): Payment | undefined {
  return db.loans.find((l) => l.id === loanId)?.payments.find((p) => p.id === paymentId);
}

type NewLoan = Omit<Loan, 'id' | 'payments' | 'createdAt' | 'updatedAt'>;

type Store = {
  ready: boolean;
  db: Database;
  addLoan: (input: NewLoan) => Loan;
  updateLoan: (id: string, patch: Partial<NewLoan>) => void;
  deleteLoan: (id: string) => void;
  addPayment: (loanId: string, input: Omit<Payment, 'id'>) => void;
  deletePayment: (loanId: string, paymentId: string) => void;
  /** Ganti atau hapus (undefined) foto bukti; file lama ikut dihapus. */
  setPaymentProof: (loanId: string, paymentId: string, proof: string | undefined) => void;
  setSettled: (loanId: string, settled: boolean) => void;
  setMeta: (meta: Partial<Meta>) => void;
  /** Simpan data kontak (null = hapus). Foto identitas lama ikut dihapus bila diganti. */
  saveContact: (name: string, info: Omit<ContactInfo, 'updatedAt'> | null) => void;
  replaceAll: (db: Database) => void;
};

const StoreContext = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [db, dispatch] = useReducer(reducer, undefined, emptyDatabase);
  const [ready, setReady] = useState(false);
  const dbRef = useRef(db);
  dbRef.current = db;

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((s) => {
        if (!s) return;
        const loaded = parseDatabase(JSON.parse(s));
        dispatch({ type: 'hydrate', db: loaded });
        // Foto yang tertinggal (sheet atau form ditutup tanpa simpan) dibersihkan saat aplikasi dibuka.
        pruneProofs(loaded);
      })
      .catch((e) => console.warn('Gagal memuat data lokal', e))
      .finally(() => setReady(true));
  }, []);

  useEffect(() => {
    if (!ready) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(db)).catch((e) =>
      console.warn('Gagal menyimpan data lokal', e),
    );
  }, [db, ready]);

  const addLoan = useCallback((input: NewLoan) => {
    const t = now();
    const loan: Loan = { ...input, id: randomUUID(), payments: [], createdAt: t, updatedAt: t };
    dispatch({ type: 'upsertLoan', loan });
    return loan;
  }, []);

  const updateLoan = useCallback((id: string, patch: Partial<NewLoan>) => {
    const cur = dbRef.current.loans.find((l) => l.id === id);
    if (!cur) return;
    dispatch({ type: 'upsertLoan', loan: { ...cur, ...patch, updatedAt: now() } });
  }, []);

  const value = useMemo<Store>(
    () => ({
      ready,
      db,
      addLoan,
      updateLoan,
      deleteLoan: (id) => {
        dbRef.current.loans.find((l) => l.id === id)?.payments.forEach((p) => deleteProof(p.proof));
        dispatch({ type: 'deleteLoan', id });
      },
      addPayment: (loanId, input) =>
        dispatch({ type: 'addPayment', loanId, payment: { ...input, id: randomUUID() } }),
      deletePayment: (loanId, paymentId) => {
        deleteProof(findPayment(dbRef.current, loanId, paymentId)?.proof);
        dispatch({ type: 'deletePayment', loanId, paymentId });
      },
      setPaymentProof: (loanId, paymentId, proof) => {
        const old = findPayment(dbRef.current, loanId, paymentId)?.proof;
        if (old && old !== proof) deleteProof(old);
        dispatch({ type: 'setPaymentProof', loanId, paymentId, proof });
      },
      setSettled: (loanId, settled) =>
        dispatch({ type: 'settle', loanId, settledAt: settled ? now() : undefined }),
      setMeta: (meta) => dispatch({ type: 'setMeta', meta }),
      saveContact: (name, info) => {
        const key = name.trim();
        const old = dbRef.current.contacts[key]?.idPhoto;
        if (old && old !== info?.idPhoto) deleteProof(old);
        dispatch({ type: 'setContact', name: key, info: info ? { ...info, updatedAt: now() } : undefined });
      },
      replaceAll: (next) => dispatch({ type: 'replaceAll', db: next }),
    }),
    [ready, db, addLoan, updateLoan],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): Store {
  const s = useContext(StoreContext);
  if (!s) throw new Error('useStore harus di dalam <StoreProvider>');
  return s;
}

export function useContact(name: string | undefined): ContactInfo | undefined {
  const { db } = useStore();
  return name ? db.contacts[name.trim()] : undefined;
}

export function useLoan(id: string | undefined): Loan | undefined {
  const { db } = useStore();
  return useMemo(() => db.loans.find((l) => l.id === id), [db.loans, id]);
}
