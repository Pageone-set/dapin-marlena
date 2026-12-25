import { useEffect, useRef } from 'react';
import { AppState } from 'react-native';
import { useStore } from '../data/store';
import { backupNow, isAutoBackupDue } from './backup';
import { currentAccount } from './googleDrive';

/**
 * Backup otomatis: saat aplikasi dibuka/kembali aktif, bila backup terakhir > 24 jam
 * dan pengguna sudah masuk Google. Gagal diam-diam, dicatat di meta.lastBackupError.
 */
export function useAutoBackup() {
  const { db, ready, setMeta } = useStore();
  const dbRef = useRef(db);
  dbRef.current = db;
  const running = useRef(false);

  useEffect(() => {
    if (!ready) return;
    const run = async () => {
      if (running.current || !isAutoBackupDue(dbRef.current)) return;
      running.current = true;
      try {
        const account = await currentAccount();
        if (!account) return;
        const info = await backupNow(dbRef.current);
        setMeta({ lastBackupAt: info.modifiedTime, lastBackupError: undefined });
      } catch (e) {
        setMeta({ lastBackupError: e instanceof Error ? e.message : String(e) });
      } finally {
        running.current = false;
      }
    };
    run();
    const sub = AppState.addEventListener('change', (s) => s === 'active' && run());
    return () => sub.remove();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);
}
