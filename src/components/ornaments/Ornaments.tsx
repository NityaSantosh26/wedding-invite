import type { SVGProps } from 'react';

/** Decorative linework only; every graphic here is aria-hidden. */

export function CornerFlourish(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true" focusable="false" {...props}>
      <path d="M2 38V6q0-4 4-4h32" />
      <path d="M8 38V12q0-4 4-4h26" opacity="0.5" />
      <circle cx="13" cy="13" r="2" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function FloralMotif(props: SVGProps<SVGSVGElement>) {
  const petals = Array.from({ length: 8 }, (_, i) => i * 45);
  return (
    <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1" aria-hidden="true" focusable="false" {...props}>
      {petals.map((angle) => (
        <ellipse key={angle} cx="24" cy="12" rx="4" ry="9" transform={`rotate(${angle} 24 24)`} />
      ))}
      <circle cx="24" cy="24" r="3.5" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function WaxSealGraphic({ monogram, ...props }: { monogram: string } & SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" focusable="false" {...props}>
      <defs>
        <radialGradient id="seal-wax" cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#b3293d" />
          <stop offset="0.6" stopColor="#8a1a2c" />
          <stop offset="1" stopColor="#5e0f1d" />
        </radialGradient>
      </defs>
      <path
        d="M50 4c6 0 9 5 15 6s11-1 15 4 1 11 4 17 9 8 8 15-7 9-9 15-1 13-8 16-12-1-18 1-9 8-16 8-10-6-16-8-13 2-18-3-1-12-4-18-9-8-8-15 7-9 9-15 1-12 7-16 12 1 18-1 9-8 16-8z"
        fill="url(#seal-wax)"
      />
      <circle cx="50" cy="50" r="31" fill="none" stroke="#e8b4bc" strokeOpacity="0.55" strokeWidth="1.5" />
      <text x="50" y="58" textAnchor="middle" fontSize="26" fontFamily="var(--font-display), serif" fill="#f4d3d8" letterSpacing="2">
        {monogram}
      </text>
    </svg>
  );
}
