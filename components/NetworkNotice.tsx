'use client';

import { useEffect, useState } from 'react';
import { Wifi, WifiOff, X } from 'lucide-react';
import styles from './NetworkNotice.module.css';

export default function NetworkNotice() {
  const [notice, setNotice] = useState<'offline' | 'restored' | null>(null);
  useEffect(() => {
    let disconnected = false;
    let timer: number;
    function sync() {
      if (!navigator.onLine) {
        window.clearTimeout(timer);
        disconnected = true;
        setNotice('offline');
      } else if (disconnected) {
        disconnected = false;
        setNotice('restored');
        timer = window.setTimeout(() => setNotice(null), 3500);
      }
    }
    sync();
    window.addEventListener('online', sync);
    window.addEventListener('offline', sync);
    window.addEventListener('pageshow', sync);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('online', sync);
      window.removeEventListener('offline', sync);
      window.removeEventListener('pageshow', sync);
    };
  }, []);

  return (
    <div className={styles.notice}>
      <span role="status" aria-atomic="true">
        {notice === 'offline' && <><WifiOff size={19} aria-hidden />İnternet bağlantısı kesildi.</>}
        {notice === 'restored' && <><Wifi size={19} aria-hidden />Bağlantı yeniden kuruldu.</>}
      </span>
      {notice === 'offline' && (
        <button type="button" aria-label="Bağlantı bildirimini kapat" onClick={() => setNotice(null)}>
          <X size={18} aria-hidden />
        </button>
      )}
    </div>
  );
}
