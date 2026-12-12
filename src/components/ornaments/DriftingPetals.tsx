import type { CSSProperties } from 'react';
import styles from './DriftingPetals.module.css';

const TINTS = [styles.rose, styles.marigold, styles.cream];

/**
 * Decorative petals falling across their container. Positions are derived from the index so the markup is
 * deterministic. `fast` is a short burst used when a scene opens; `slow` is a gentle ambient drift.
 * Hidden entirely under prefers-reduced-motion.
 */
export function DriftingPetals({ count = 14, pace = 'slow' }: { count?: number; pace?: 'slow' | 'fast' }) {
  return (
    <div className={styles.field} aria-hidden="true">
      {Array.from({ length: count }, (_, i) => {
        const base = pace === 'fast' ? 3 : 10;
        const style = {
          '--x': `${(i * 37 + 11) % 100}%`,
          '--s': `${0.6 + ((i * 7) % 5) * 0.18}rem`,
          '--d': `${base + ((i * 5) % 7) * (pace === 'fast' ? 0.5 : 1.4)}s`,
          '--delay': `${-((i * 3) % 10) * (pace === 'fast' ? 0.35 : 1.1)}s`,
          '--sway': `${(i % 2 ? 1 : -1) * (30 + ((i * 11) % 60))}px`,
          '--rot': `${(i % 2 ? 1 : -1) * (180 + ((i * 29) % 240))}deg`,
        } as CSSProperties;
        return <span key={i} className={`${styles.petal} ${TINTS[i % TINTS.length]}`} style={style} />;
      })}
    </div>
  );
}
