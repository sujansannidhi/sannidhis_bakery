import type { ReactElement } from 'react'
import Link from 'next/link'
import { site, telHref } from '@/lib/site'
import { Crest } from './Crest'
import styles from './SiteFooter.module.css'

/**
 * Facts that have not been supplied are omitted rather than filled with a
 * plausible-looking placeholder. A wrong phone number on a live site is a real
 * problem; a missing one is only an unfinished one.
 */
export function SiteFooter(): ReactElement {
  const { contact, hours, leadTime, location } = site
  const year = new Date().getFullYear()

  return (
    <footer className={`band band--deep ${styles.footer}`}>
      <div className="container">
        <div className={styles.top}>
          <Crest size={132} variant="seal" on="currant" className={styles.seal} />
          <p className={styles.promise}>{site.promise}</p>
        </div>

        <div className={styles.grid}>
          <div>
            <h2 className={styles.groupTitle}>Order</h2>
            <ul className={styles.list}>
              <li>
                <Link href="/custom-orders">Request a cake</Link>
              </li>
              <li>
                <Link href="/gallery">Gallery</Link>
              </li>
              <li>
                <Link href="/pricing">Pricing &amp; menu</Link>
              </li>
              <li>
                <Link href="/contact#faq">Questions</Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className={styles.groupTitle}>The bakery</h2>
            <ul className={styles.list}>
              <li>
                <Link href="/about">Our story</Link>
              </li>
              <li>
                <Link href="/contact">Contact</Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className={styles.groupTitle}>Pickup</h2>
            <ul className={styles.list}>
              <li>
                Pickup only in {location.pickupArea ?? 'Frisco, TX'}. We
                don&rsquo;t deliver.
              </li>
              {hours && <li>{hours}</li>}
              {leadTime.cakes && <li>Please order {leadTime.cakes} ahead</li>}
            </ul>
          </div>

          <div>
            <h2 className={styles.groupTitle}>Say hello</h2>
            <ul className={styles.list}>
              <li>
                <a href={contact.instagramUrl} target="_blank" rel="noopener noreferrer">
                  Instagram @{contact.instagram}
                </a>
              </li>
              {contact.phone && (
                <li>
                  <a href={telHref(contact.phone)}>{contact.phone}</a>
                </li>
              )}
              {contact.email && (
                <li>
                  <a href={`mailto:${contact.email}`}>{contact.email}</a>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className={styles.base}>
          {/* Texas cottage food law requires this disclosure. Stated plainly
              rather than buried. */}
          {site.cottageDisclosure && (
            <p className={styles.disclosure}>{site.cottageDisclosure}</p>
          )}
          <p className={styles.legal}>
            {`© ${year} Sannidhi’s Bakery, a mother-and-son home bakery in Frisco, Texas. `}
            {/* The owner's way in. Quiet on purpose: a staff door, not a
                customer one. The admin itself is noindex. */}
            <Link href="/admin" className={styles.admin}>
              Admin
            </Link>
          </p>
        </div>
      </div>
    </footer>
  )
}
