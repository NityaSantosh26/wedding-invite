import styles from './MandapamArt.module.css';

/**
 * Decorative mandapam backdrop: a mango-leaf and marigold toran across the top, hanging marigold and jasmine
 * strands, and banana-trunk style pillars. Placeholder art built from simple shapes; it carries no information
 * (every detail also exists as text), so everything here is aria-hidden.
 */

const SWAG = { x0: 0, y0: 14, cx: 200, cy: 134, x1: 400, y1: 14 };
const STEPS = 18;

interface Sample {
  x: number;
  y: number;
  angle: number;
}

const samples: Sample[] = Array.from({ length: STEPS + 1 }, (_, i) => {
  const t = i / STEPS;
  const u = 1 - t;
  const x = u * u * SWAG.x0 + 2 * u * t * SWAG.cx + t * t * SWAG.x1;
  const y = u * u * SWAG.y0 + 2 * u * t * SWAG.cy + t * t * SWAG.y1;
  const dx = 2 * u * (SWAG.cx - SWAG.x0) + 2 * t * (SWAG.x1 - SWAG.cx);
  const dy = 2 * u * (SWAG.cy - SWAG.y0) + 2 * t * (SWAG.y1 - SWAG.cy);
  return { x, y, angle: (Math.atan2(dy, dx) * 180) / Math.PI };
});

const LEAF = 'M0 0C5 8 5 20 0 32C-5 20-5 8 0 0Z';

export function MandapamToran() {
  return (
    <svg className={styles.toran} viewBox="0 0 400 150" aria-hidden="true" focusable="false">
      <path d={`M${SWAG.x0} ${SWAG.y0}Q${SWAG.cx} ${SWAG.cy} ${SWAG.x1} ${SWAG.y1}`} fill="none" stroke="#c9a24b" strokeWidth="2.5" />
      {samples.map((p, i) => (
        <g key={i} transform={`translate(${p.x} ${p.y})`}>
          <path d={LEAF} fill={i % 2 ? '#3f7d3a' : '#4f9247'} transform={`rotate(${p.angle})`} />
          <circle cx="0" cy="-1" r="4.2" fill={i % 2 ? '#f5a623' : '#ff8c1a'} />
          {i % 3 === 1 ? (
            <g>
              {Array.from({ length: 4 + (i % 3) }, (_, k) => (
                <circle key={k} cx="0" cy={12 + k * 8} r="3" fill={k % 2 ? '#fff3d6' : '#f5a623'} />
              ))}
            </g>
          ) : null}
        </g>
      ))}
    </svg>
  );
}

export function MandapamPillar() {
  return (
    <svg className={styles.pillar} viewBox="0 0 40 200" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="mandapam-pillar" x1="0" x2="1">
          <stop offset="0" stopColor="#5e2a2a" />
          <stop offset="0.5" stopColor="#c9a24b" />
          <stop offset="1" stopColor="#5e2a2a" />
        </linearGradient>
        <pattern id="mandapam-pillar-flowers" width="40" height="20" patternUnits="userSpaceOnUse">
          <circle cx="8" cy="5" r="4" fill="#f5a623" />
          <circle cx="22" cy="10" r="4" fill="#ff8c1a" />
          <circle cx="34" cy="15" r="4" fill="#fff3d6" />
        </pattern>
      </defs>
      <rect width="40" height="200" fill="url(#mandapam-pillar)" />
      <rect y="0" width="40" height="200" fill="url(#mandapam-pillar-flowers)" opacity="0.8" />
    </svg>
  );
}

/** A brass lamp. `data-glow` and `data-flame` let a scene light it with GSAP; the flame also flickers in CSS. */
export function BrassLamp({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 60 96" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="lamp-glow">
          <stop offset="0" stopColor="#ffd98a" stopOpacity="0.85" />
          <stop offset="1" stopColor="#ffd98a" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="lamp-brass" x1="0" x2="1">
          <stop offset="0" stopColor="#a8761f" />
          <stop offset="0.5" stopColor="#f3d47a" />
          <stop offset="1" stopColor="#a8761f" />
        </linearGradient>
      </defs>
      <circle data-glow className={styles.lampGlow} cx="30" cy="30" r="30" fill="url(#lamp-glow)" />
      <path d="M12 86q18-22 36 0z" fill="url(#lamp-brass)" />
      <rect x="27" y="52" width="6" height="32" rx="2" fill="url(#lamp-brass)" />
      <path d="M8 44q22 22 44 0z" fill="url(#lamp-brass)" />
      <g data-flame className={styles.flameWrap}>
        <path className={styles.flame} d="M30 16q9 12 0 28q-9-16 0-28z" fill="#ffcf5a" />
        <path className={styles.flame} d="M30 28q4 6 0 14q-4-8 0-14z" fill="#fff4cf" />
      </g>
    </svg>
  );
}
