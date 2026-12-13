import type { CSSProperties, SVGProps } from 'react';

/**
 * Lightweight SVG art for the Telugu wedding curtain entrance: zari patterns, mango-leaf toranam,
 * hanging flower strands and a standing brass lamp. Purely decorative, so everything is aria-hidden.
 * <CurtainDefs /> must be rendered once; the other pieces reference its gradients and patterns.
 */

const HIDDEN: CSSProperties = { position: 'absolute', width: 0, height: 0, overflow: 'hidden' };

function Buti({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {[0, 45, 90, 135].map((angle) => (
        <ellipse key={angle} rx="1.9" ry={angle % 90 === 0 ? 5.4 : 4} transform={`rotate(${angle})`} />
      ))}
      <circle r="1.6" fill="#7a1226" fillOpacity="0.7" />
    </g>
  );
}

export function CurtainDefs() {
  return (
    <svg style={HIDDEN} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="tc-gold" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#7a5a12" />
          <stop offset="0.3" stopColor="#f4d77a" />
          <stop offset="0.6" stopColor="#b8861b" />
          <stop offset="0.85" stopColor="#f0cf6e" />
          <stop offset="1" stopColor="#7a5a12" />
        </linearGradient>
        <linearGradient id="tc-leaf" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#2c6a2b" />
          <stop offset="1" stopColor="#68ad4f" />
        </linearGradient>
        <radialGradient id="tc-marigold" cx="0.5" cy="0.45" r="0.6">
          <stop offset="0" stopColor="#ffd24a" />
          <stop offset="0.65" stopColor="#f58a07" />
          <stop offset="1" stopColor="#d9480f" />
        </radialGradient>
        <linearGradient id="tc-flame" x1="0" x2="0" y1="1" y2="0">
          <stop offset="0" stopColor="#ff7a18" />
          <stop offset="0.55" stopColor="#ffd76a" />
          <stop offset="1" stopColor="#fff7d0" />
        </linearGradient>
        {/* Gold zari weave in the border bands. */}
        <pattern id="tc-zari" width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M12 2 22 12 12 22 2 12Z" fill="none" stroke="#4a0a14" strokeWidth="1.6" strokeOpacity="0.75" />
          <circle cx="12" cy="12" r="2.6" fill="#4a0a14" fillOpacity="0.75" />
        </pattern>
        {/* Small woven gold motifs scattered across the silk. */}
        <pattern id="tc-buti" width="54" height="68" patternUnits="userSpaceOnUse">
          <g fill="#e7c566" fillOpacity="0.5">
            <Buti x={14} y={17} />
            <Buti x={41} y={51} />
          </g>
        </pattern>
      </defs>
    </svg>
  );
}

/** Fills its box with a defined pattern. Used for the silk motifs and the zari bands. */
export function PatternFill({ pattern, className }: { pattern: 'tc-zari' | 'tc-buti'; className?: string }) {
  return (
    <svg className={className} width="100%" height="100%" aria-hidden="true" focusable="false">
      <rect width="100%" height="100%" fill={`url(#${pattern})`} />
    </svg>
  );
}

const LEAF_COUNT = 13;
const LEAF_STEP = 400 / LEAF_COUNT;
const LEAVES = Array.from({ length: LEAF_COUNT }, (_, i) => ({ x: LEAF_STEP * (i + 0.5), long: i % 2 === 0 }));
const BLOSSOMS = Array.from({ length: LEAF_COUNT - 1 }, (_, i) => LEAF_STEP * (i + 1));
const SWAG = 'M0 36Q100 104 200 36Q300 104 400 36';
const SWAG_INNER = 'M0 28Q100 84 200 28Q300 84 400 28';

/** Mango-leaf toranam with marigold blossoms and draped marigold and jasmine garlands. */
export function Toranam({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 400 112" preserveAspectRatio="xMidYMin meet" aria-hidden="true" focusable="false">
      <rect width="400" height="8" fill="url(#tc-gold)" />
      {LEAVES.map(({ x, long }) => (
        <g key={x} transform={`translate(${x} 7) scale(1 ${long ? 1 : 0.78})`}>
          <path d="M0 0C10 10 10 32 0 50C-10 32-10 10 0 0Z" fill="url(#tc-leaf)" />
          <path d="M0 3V42" stroke="#c4e6a0" strokeOpacity="0.5" strokeWidth="0.9" />
        </g>
      ))}
      {BLOSSOMS.map((x) => (
        <g key={x} transform={`translate(${x} 14)`}>
          <circle r="7.5" fill="url(#tc-marigold)" />
          <circle r="3.6" fill="#c2410c" fillOpacity="0.5" />
          <circle cx="-1.4" cy="-1.6" r="1.3" fill="#fff3b0" fillOpacity="0.8" />
        </g>
      ))}
      <path d={SWAG_INNER} fill="none" stroke="#fff8e8" strokeWidth="6" strokeLinecap="round" strokeDasharray="0 10" />
      <path d={SWAG} fill="none" stroke="#f28c0f" strokeWidth="11" strokeLinecap="round" strokeDasharray="0 13" />
      <path d={SWAG} fill="none" stroke="#fffaf0" strokeWidth="7" strokeLinecap="round" strokeDasharray="0 13" strokeDashoffset="6.5" />
      {[100, 300].map((x) => (
        <g key={x} transform={`translate(${x} 71)`}>
          <path d="M0 0V14" stroke="url(#tc-gold)" strokeWidth="1.4" />
          <path d="M-5 14H5L3.5 24H-3.5Z" fill="url(#tc-gold)" />
        </g>
      ))}
    </svg>
  );
}

/** A hanging strand of alternating marigold and jasmine, ending in a gold tassel. */
export function FlowerStrand({ className }: { className?: string }) {
  const stem = 'M14 0C22 90 6 190 14 290S14 360 14 368';
  return (
    <svg className={className} viewBox="0 0 28 420" aria-hidden="true" focusable="false">
      <path d={stem} fill="none" stroke="#f28c0f" strokeWidth="12" strokeLinecap="round" strokeDasharray="0 15" />
      <path d={stem} fill="none" stroke="#fffaf0" strokeWidth="8" strokeLinecap="round" strokeDasharray="0 15" strokeDashoffset="7.5" />
      <path d="M14 366V378" stroke="url(#tc-gold)" strokeWidth="1.6" />
      <path d="M8 378H20L22 400H6Z" fill="url(#tc-gold)" />
      <path d="M8 402V416M14 402V418M20 402V416" stroke="#d6a93a" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

/** Standing brass deepam. The flame carries a class so CSS can flicker it. */
export function Deepam({ className, flameClassName }: { className?: string; flameClassName?: string }) {
  return (
    <svg className={className} viewBox="0 0 64 170" aria-hidden="true" focusable="false">
      <path d="M8 162Q32 148 56 162L52 169Q32 173 12 169Z" fill="url(#tc-gold)" />
      <rect x="28" y="64" width="8" height="90" fill="url(#tc-gold)" />
      {[92, 114, 136].map((y) => (
        <ellipse key={y} cx="32" cy={y} rx="11" ry="3.6" fill="url(#tc-gold)" stroke="#6d4d0f" strokeWidth="0.6" />
      ))}
      <ellipse cx="32" cy="152" rx="14" ry="4.5" fill="url(#tc-gold)" stroke="#6d4d0f" strokeWidth="0.6" />
      <path d="M5 54Q32 98 59 54Z" fill="url(#tc-gold)" stroke="#6d4d0f" strokeWidth="0.8" />
      <ellipse cx="32" cy="54" rx="27" ry="5.5" fill="#f4d77a" stroke="#7a5a12" strokeWidth="0.8" />
      <ellipse cx="32" cy="53" rx="22" ry="3.4" fill="#7a4a0a" />
      <path className={flameClassName} d="M32 16C41 29 41 43 32 52C23 43 23 29 32 16Z" fill="url(#tc-flame)" />
    </svg>
  );
}

export function HeartGlyph({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path
        d="M12 21s-7-4.6-9.5-9C.8 8.3 3 4.5 6.7 4.5c2 0 3.6 1 5.3 3 1.7-2 3.3-3 5.3-3 3.7 0 5.9 3.8 4.2 7.5C19 16.4 12 21 12 21z"
        fill="currentColor"
      />
    </svg>
  );
}

/** Thin gold divider with a small lotus-like centre. */
export function GoldDivider(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 160 16" aria-hidden="true" focusable="false" {...props}>
      <path d="M0 8H62M98 8H160" stroke="currentColor" strokeWidth="1" strokeOpacity="0.7" />
      <g fill="currentColor">
        <path d="M80 2C84 6 84 10 80 14C76 10 76 6 80 2Z" />
        <path d="M70 5C75 6 77 9 77 13C72 12 70 9 70 5ZM90 5C85 6 83 9 83 13C88 12 90 9 90 5Z" fillOpacity="0.7" />
      </g>
    </svg>
  );
}
