import type { Metadata } from 'next';
import styles from './simple-page.module.css';

export const metadata: Metadata = {
  title: 'Invitation not found',
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <main className={styles.page}>
      <h1 className={styles.title}>Invitation not found</h1>
      <p className={styles.text}>This link does not match an invitation. Please check the link you were sent.</p>
    </main>
  );
}
