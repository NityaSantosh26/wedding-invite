import type { WeddingConfig } from '@/lib/wedding-schema';
import type { ReactNode } from 'react';
import styles from './WeddingDetails.module.css';

interface EventBlock {
  label: string;
  displayDate: string;
  displayTime?: string;
  displayNote?: string;
  venueName: string;
  address: string;
  mapsUrl?: string;
}

/**
 * Plain presentation of the confirmed wedding details. Also used as the no-JavaScript fallback, so it must not
 * depend on client state. `data-reveal` marks the blocks a scene may animate in; without animation they are
 * simply visible.
 */
export function WeddingDetails({
  wedding,
  actions,
}: {
  wedding: WeddingConfig;
  /** Shown after the events (for example Add to Calendar). */
  actions?: ReactNode;
}) {
  const { couple, event, invitation } = wedding;

  const blocks: EventBlock[] = [
    ...(event.earlierEvents ?? []),
    {
      label: event.label ?? 'Muhurtham',
      displayDate: event.displayDate,
      displayTime: event.displayTime,
      displayNote: event.displayNote,
      venueName: event.venueName,
      address: event.address,
      mapsUrl: event.mapsUrl,
    },
  ];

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
      {blocks.map((block) => (
        <section key={block.label} className={styles.event} data-reveal>
          <h4 className={styles.eventLabel}>{block.label}</h4>
          <dl className={styles.list}>
            <div>
              <dt>Date</dt>
              <dd>{block.displayDate}</dd>
            </div>
            {block.displayTime ? (
              <div>
                <dt>Time</dt>
                <dd>
                  {block.displayTime}
                  {block.displayNote ? (
                    <>
                      <br />
                      {block.displayNote}
                    </>
                  ) : null}
                </dd>
              </div>
            ) : null}
            <div>
              <dt>Venue</dt>
              <dd>{block.venueName}</dd>
            </div>
            <div>
              <dt>Address</dt>
              <dd>{block.address}</dd>
              {block.mapsUrl ? (
                <a className={styles.mapsLink} href={block.mapsUrl} target="_blank" rel="noopener noreferrer">
                  Open in Maps
                  <span className={styles.srOnly}> for {block.venueName} (opens in a new tab)</span>
                </a>
              ) : null}
            </div>
          </dl>
        </section>
      ))}
      {actions ? <div data-reveal>{actions}</div> : null}
    </div>
  );
}
