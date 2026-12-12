import type { CountdownParts } from '@/lib/countdown';
import styles from './ClockDial.module.css';

const RING = 2 * Math.PI * 92;
const pad = (value: number) => String(value).padStart(2, '0');

const ticks = Array.from({ length: 60 }, (_, i) => ({ angle: i * 6, long: i % 5 === 0 }));
const lotus = Array.from({ length: 12 }, (_, i) => i * 30);

/**
 * Ornate clock face for the countdown. The outer ring fills with the seconds of the current minute and the
 * numbers sit inside. The graphic is decorative and aria-hidden; screen readers get a text summary from the scene.
 */
export function ClockDial({ parts }: { parts: CountdownParts }) {
  const progress = (parts.seconds + 1) / 60;

  return (
    <div className={styles.dial} data-dial aria-hidden="true">
      <svg className={styles.face} viewBox="0 0 200 200" focusable="false">
        <circle cx="100" cy="100" r="98" fill="none" stroke="#c9a24b" strokeWidth="1.5" />
        <circle cx="100" cy="100" r="92" fill="none" stroke="#c9a24b" strokeOpacity="0.25" strokeWidth="3" />
        <circle
          className={styles.sweep}
          cx="100"
          cy="100"
          r="92"
          fill="none"
          stroke="#f3d47a"
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray={RING}
          strokeDashoffset={RING * (1 - progress)}
          style={{ transition: parts.seconds === 59 ? 'none' : undefined }}
          transform="rotate(-90 100 100)"
        />
        {ticks.map((tick) => (
          <line
            key={tick.angle}
            x1="100"
            y1={tick.long ? 10 : 12}
            x2="100"
            y2={tick.long ? 17 : 15}
            stroke="#c9a24b"
            strokeWidth={tick.long ? 1.6 : 0.8}
            transform={`rotate(${tick.angle} 100 100)`}
          />
        ))}
        {lotus.map((angle) => (
          <ellipse
            key={angle}
            cx="100"
            cy="34"
            rx="5"
            ry="11"
            fill="none"
            stroke="#c9a24b"
            strokeOpacity="0.55"
            strokeWidth="1"
            transform={`rotate(${angle} 100 100)`}
          />
        ))}
        <circle cx="100" cy="100" r="62" fill="#2b0d1a" fillOpacity="0.7" stroke="#c9a24b" strokeWidth="1" />
      </svg>

      <div className={styles.readout}>
        <div className={styles.days} data-unit>
          <span key={parts.days} className={styles.big}>
            {pad(parts.days)}
          </span>
          <span className={styles.label}>days</span>
        </div>
        <div className={styles.row}>
          <div className={styles.cell} data-unit>
            <span key={parts.hours} className={styles.small}>
              {pad(parts.hours)}
            </span>
            <span className={styles.label}>hrs</span>
          </div>
          <div className={styles.cell} data-unit>
            <span key={parts.minutes} className={styles.small}>
              {pad(parts.minutes)}
            </span>
            <span className={styles.label}>min</span>
          </div>
          <div className={styles.cell} data-unit>
            <span key={parts.seconds} className={`${styles.small} ${styles.second}`}>
              {pad(parts.seconds)}
            </span>
            <span className={styles.label}>sec</span>
          </div>
        </div>
      </div>
    </div>
  );
}
