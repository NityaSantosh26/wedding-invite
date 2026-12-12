import { canOfferCalendar, googleCalendarUrl, icsPath } from '@/lib/calendar';
import type { WeddingConfig } from '@/lib/wedding-schema';
import styles from './AddToCalendar.module.css';

/**
 * One primary action that opens a static `.ics` file (no platform detection, no Blob), plus a small text link to
 * Google Calendar. Renders nothing when calendar is disabled or the configured date is invalid.
 */
export function AddToCalendar({ wedding }: { wedding: WeddingConfig }) {
  if (!canOfferCalendar(wedding)) return null;
  const google = googleCalendarUrl(wedding);

  return (
    <div className={styles.calendar}>
      <a className={`button ${styles.primary}`} href={icsPath(wedding.slug)}>
        Add to Calendar
      </a>
      <p className={styles.hint}>Opens in your calendar app</p>
      {google ? (
        <a className={styles.other} href={google} target="_blank" rel="noopener noreferrer">
          Other options (Google Calendar)
          <span className="visually-hidden"> (opens in a new tab)</span>
        </a>
      ) : null}
    </div>
  );
}
