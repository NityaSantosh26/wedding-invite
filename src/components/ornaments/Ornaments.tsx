import type { SVGProps } from 'react';

/** Decorative linework only; every graphic here is aria-hidden. */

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
