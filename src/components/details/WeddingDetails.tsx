import type { ReactNode } from 'react';
import type { WeddingConfig } from '@/lib/wedding-schema';
import { VenueLink } from './VenueLink';
import styles from './WeddingDetails.module.css';

/**
 * Plain presentation of the confirmed wedding details. Also used as the no-JavaScript fallback, so it must not
 * depend on client state. `data-reveal` marks the blocks a scene may animate in; without animation they are
 * simply visible.
 */
export function WeddingDetails({
  wedding,
  addressAction,
  actions,
}: {
  wedding: WeddingConfig;
  /** Shown under the address (for example a copy button). */
  addressAction?: ReactNode;
  /** Shown after the directions link (for example Add to Calendar). */
  actions?: ReactNode;
}) {
  const { couple, event, invitation } = wedding;

  return (
    <div className={styles.details}>
      <h3 className={styles.names} data-reveal>
        {couple.brideName} &amp; {couple.groomName}
      </h3>
      {invitation.message ? (
        <p className={styles.message} data-reveal>
          {invitation.message}
        </p>
      ) : null}
      <dl className={styles.list}>
        <div data-reveal>
          <dt>Date</dt>
          <dd>{event.displayDate}</dd>
        </div>
        {event.displayTime ? (
          <div data-reveal>
            <dt>Muhurtham</dt>
            <dd>{event.displayTime}</dd>
          </div>
        ) : null}
        <div data-reveal>
          <dt>Venue</dt>
          <dd>{event.venueName}</dd>
        </div>
        <div data-reveal>
          <dt>Address</dt>
          <dd>{event.address}</dd>
          {addressAction}
        </div>
      </dl>
      <div className={styles.actions} data-reveal>
        <VenueLink href={event.mapsUrl} />
      </div>
      {actions ? <div data-reveal>{actions}</div> : null}
    </div>
  );
}
