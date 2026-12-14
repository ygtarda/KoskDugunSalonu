'use client';

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { MapPin, ShieldCheck, X } from 'lucide-react';
import { MediaSkeleton } from './Skeleton';
import styles from './Privacy.module.css';

const key = 'kosk_maps_v1';
const Privacy = createContext({ allowed: false, open: () => {} });

export function PrivacyButton() {
  const { open } = useContext(Privacy);
  return <button type="button" className={styles.link} onClick={open}>Çerez tercihleri</button>;
}

export function MapConsent(props: React.IframeHTMLAttributes<HTMLIFrameElement>) {
  const { allowed } = useContext(Privacy);
  return allowed ? <MapFrame {...props} /> : (
    <div className={styles.map}>
      <MapPin aria-hidden />
      <p>Haritayı görmek için Google Haritalar’a izin verin.</p>
      <PrivacyButton />
    </div>
  );
}

function MapFrame(props: React.IframeHTMLAttributes<HTMLIFrameElement>) {
  const [pending, setPending] = useState(true);
  return (
    <>
      {pending && <MediaSkeleton />}
      <iframe {...props} title={props.title} onLoad={() => setPending(false)} onError={() => setPending(false)} />
    </>
  );
}

export function PrivacyProvider({ children }: { children: ReactNode }) {
  const [allowed, setAllowed] = useState(false);
  const [visible, setVisible] = useState(false);
  const [details, setDetails] = useState(false);
  const [checked, setChecked] = useState(false);
  const panel = useRef<HTMLElement>(null);
  const trigger = useRef<HTMLElement | null>(null);

  useEffect(() => {
    function sync() {
      let value = null;
      try { value = localStorage.getItem(key); } catch { /* Private browsing */ }
      setAllowed(value === 'yes');
      setVisible(value !== 'yes' && value !== 'no');
      setDetails(false);
    }
    function changed(event: StorageEvent) {
      if (!event.key || event.key === key) sync();
    }
    sync();
    window.addEventListener('storage', changed);
    return () => window.removeEventListener('storage', changed);
  }, []);

  function open() {
    trigger.current = document.activeElement as HTMLElement;
    setChecked(allowed);
    setDetails(true);
    setVisible(true);
    requestAnimationFrame(() => panel.current?.focus());
  }

  function close() {
    setVisible(false);
    trigger.current?.focus();
    trigger.current = null;
  }

  function save(maps: boolean) {
    try { localStorage.setItem(key, maps ? 'yes' : 'no'); } catch { /* Keep in memory */ }
    setAllowed(maps);
    close();
  }

  return (
    <Privacy.Provider value={{ allowed, open }}>
      {children}
      {visible && (
        <aside className={styles.panel} ref={panel} tabIndex={-1} aria-labelledby="privacy-title"
          onKeyDown={event => { if (event.key === 'Escape') close(); }}>
          <button className={styles.close} onClick={close} aria-label="Tercihleri değiştirmeden kapat"><X size={17} /></button>
          <h2 id="privacy-title"><ShieldCheck size={21} aria-hidden /> Çerez ve gizlilik tercihleri</h2>
          <p>Tercihlerinizi tarayıcınızda saklıyoruz. İzin verirseniz Google Haritalar yüklenir. Google çerez kullanabilir ve IP adresinizi alabilir.</p>
          <p><a href="/cerez-politikasi">Çerez Politikası</a> · <a href="/gizlilik">Aydınlatma Metni</a></p>
          {details ? (
            <>
              <label><input type="checkbox" checked={checked} onChange={e => setChecked(e.target.checked)} /> Google Haritalar’a izin ver</label>
              <div className={styles.actions}>
                <button onClick={() => setDetails(false)}>Geri</button>
                <button onClick={() => save(checked)}>Tercihimi kaydet</button>
              </div>
            </>
          ) : (
            <>
              <div className={styles.actions}>
                <button onClick={() => save(false)}>Yalnızca zorunlular</button>
                <button onClick={() => save(true)}>Tümünü kabul et</button>
              </div>
              <button className={styles.manage} onClick={() => { setChecked(allowed); setDetails(true); }}>Tercihleri yönet</button>
            </>
          )}
        </aside>
      )}
    </Privacy.Provider>
  );
}
