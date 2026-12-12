import { Fragment } from 'react';
import styles from './SplitChars.module.css';

/**
 * Renders text as word > character spans so GSAP can stagger a typographic
 * reveal. The full text is exposed through aria-label; the spans are hidden
 * from assistive tech so it is not read letter by letter.
 */
export function SplitChars({ text, className }: { text: string; className?: string }) {
  const words = text.split(/\s+/).filter(Boolean);

  return (
    <span className={className}>
      <span className="visually-hidden">{text}</span>
      <span aria-hidden="true">
        {words.map((word, wordIndex) => (
          <Fragment key={wordIndex}>
            <span className={styles.word}>
              {Array.from(word).map((char, charIndex) => (
                <span key={charIndex} data-char className={styles.char}>
                  {char}
                </span>
              ))}
            </span>
            {wordIndex < words.length - 1 ? ' ' : null}
          </Fragment>
        ))}
      </span>
    </span>
  );
}
