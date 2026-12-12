import { WeddingExperience } from '@/components/experience/WeddingExperience';
import { getHomeWedding } from '@/data/weddings';
import { buildWeddingMetadata } from '@/lib/metadata';
import type { Metadata } from 'next';
import styles from './simple-page.module.css';

// With one invitation configured it is served here, so the site address itself is the invitation link.
// With several, this page deliberately does not list them: invitations are private links.
export function generateMetadata(): Metadata {
  const wedding = getHomeWedding();
  return wedding
    ? buildWeddingMetadata(wedding, '/')
    : { title: 'A Little Click of Love', robots: { index: false, follow: false } };
}

export default function Home() {
  const wedding = getHomeWedding();
  if (wedding) return <WeddingExperience wedding={wedding} />;

  return (
    <main className={styles.page}>
      <h1 className={styles.title}>A Little Click of Love</h1>
      <p className={styles.text}>Digital wedding invitations. Please use the link you were sent.</p>
    </main>
  );
}

