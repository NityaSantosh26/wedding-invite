import styles from './WeddingDetails.module.css';

export function VenueLink({ href }: { href: string }) {
  return (
    <a className={styles.mapsLink} href={href} target="_blank" rel="noopener noreferrer">
      Get directions on Google Maps
      <span className="visually-hidden"> (opens in a new tab)</span>
    </a>
  );
}
