'use client';

import { useEffect, useId, useRef, type ReactNode } from 'react';
import styles from './SceneFrame.module.css';

/**
 * Shared wrapper for every scene: a labelled landmark whose heading receives
 * focus on mount so keyboard and screen-reader users land in the new scene.
 */
export function SceneFrame({
  title,
  hideTitle = false,
  variant = 'centered',
  children,
}: {
  title: string;
  /** Keep the heading for assistive tech and focus, but hide it visually. */
  hideTitle?: boolean;
  variant?: 'centered' | 'fullscreen';
  children: ReactNode;
}) {
  const headingId = useId();
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
  }, []);

  return (
    <section className={variant === 'fullscreen' ? styles.fullscreen : styles.frame} aria-labelledby={headingId}>
      <h2 id={headingId} ref={headingRef} tabIndex={-1} className={hideTitle ? 'visually-hidden' : styles.title}>
        {title}
      </h2>
      {children}
    </section>
  );
}
