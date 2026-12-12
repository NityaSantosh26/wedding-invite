'use client';

import { useEffect, useRef, useState } from 'react';
import styles from './CopyAddress.module.css';

type Status = 'idle' | 'copied' | 'failed';

/** Last-resort copy for browsers without the async clipboard API (for example, non-secure contexts). */
function legacyCopy(text: string): boolean {
  const field = document.createElement('textarea');
  field.value = text;
  field.setAttribute('readonly', '');
  field.style.position = 'fixed';
  field.style.opacity = '0';
  document.body.appendChild(field);
  field.select();
  try {
    return document.execCommand('copy');
  } catch {
    return false;
  } finally {
    document.body.removeChild(field);
  }
}

export function CopyAddress({ text }: { text: string }) {
  const [status, setStatus] = useState<Status>('idle');
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  async function copy() {
    let ok = false;
    try {
      await navigator.clipboard.writeText(text);
      ok = true;
    } catch {
      ok = legacyCopy(text);
    }
    setStatus(ok ? 'copied' : 'failed');
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setStatus('idle'), 2500);
  }

  return (
    <span className={styles.wrap}>
      <button type="button" className={styles.copy} onClick={copy}>
        Copy address
      </button>
      <span role="status" className={styles.status}>
        {status === 'copied' ? 'Address copied' : status === 'failed' ? 'Could not copy. Select the address instead.' : ''}
      </span>
    </span>
  );
}
