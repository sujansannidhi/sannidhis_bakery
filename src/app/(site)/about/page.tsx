import type { Metadata } from 'next'
import type { ReactElement } from 'react'
import Link from 'next/link'
import { PageHead } from '@/components/PageHead'
import { Photo } from '@/components/Photo'
import { Crest } from '@/components/Crest'
import { site } from '@/lib/site'
import { KITCHEN_ALT, KITCHEN_IMAGE } from '@/lib/kitchen'
import { byIdOrNull } from '@/lib/products'
import styles from './about.module.css'

export const metadata: Metadata = {
  title: 'Our story',
  description:
    'Sannidhi’s Bakery is a mother-and-son home bakery in Frisco, TX. We make custom fresh cream cakes by hand in our home kitchen, as a Texas cottage food operation.',
  alternates: { canonical: '/about' },
}

export default async function AboutPage(): Promise<ReactElement> {
  const cake = await byIdOrNull('saree-two-tier')
  const story = (site.story ?? '').trim().split(/\n\n+/).filter(Boolean)
  const [opening, ...rest] = story

  return (
    <>
      <PageHead title="A mother and son, baking at home.">
        <p>{site.promise}</p>
      </PageHead>

      {/* ── The story, in their own words ────────────────────────────────── */}
      <section className="section">
        <div className="container">
          <div className={styles.story}>
            <div className={styles.figure}>
              <Photo
                image={KITCHEN_IMAGE}
                alt={KITCHEN_ALT}
                sizes="(min-width: 900px) 40vw, 90vw"
                priority
              />
            </div>

            <div className={styles.body}>
              {opening && <p className={styles.opening}>{opening}</p>}
              {rest.map((para) => (
                <p key={para.slice(0, 24)}>{para}</p>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── How we work ──────────────────────────────────────────────────── */}
      <section className="section section--shelf">
        <div className="container">
          <div className={styles.split}>
            <div className={styles.body}>
              <span className="ornament" aria-hidden="true">
                <span />
              </span>
              <h2>How we work</h2>
              <p>
                Almost everything we make is custom. You send us a date, the
                occasion and your idea, often with a photo. We reply with a
                design and a price before anything is agreed.
              </p>
              <p>
                We bake one order at a time, and the person who bakes your cake
                is the person who replies to your message. We make one or two
                tiers. Two is our maximum.
              </p>
              <p>
                There is no shop to visit. Orders are arranged ahead and picked
                up in Frisco at a time we agree with you.
              </p>
              <Link href="/gallery" className="btn btn--quiet">
                See the cakes we have made
              </Link>
            </div>

            {cake && (
              <Photo
                image={cake.image}
                alt={cake.alt}
                className={styles.cake}
                sizes="(min-width: 900px) 36vw, 90vw"
              />
            )}
          </div>
        </div>
      </section>

      {/* ── A home kitchen, stated plainly ───────────────────────────────── */}
      <section className="section">
        <div className="container">
          <div className={styles.kitchen}>
            <span className="ornament" aria-hidden="true">
              <span />
            </span>
            <h2>A Texas home kitchen</h2>
            <p>
              {site.kitchenNote} Cottage food means we bake at home and sell
              directly to you.
            </p>

            {site.cottageDisclosure && (
              <p className={styles.disclosure}>{site.cottageDisclosure}</p>
            )}

            {site.certification && (
              <p>
                <strong>Food handler certified.</strong> The person baking your
                order holds a {site.certification.name} certificate from{' '}
                {site.certification.issuer} (certificate{' '}
                {site.certification.number}), valid to{' '}
                {new Date(site.certification.expires).toLocaleDateString('en-US', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                  timeZone: 'UTC',
                })}
                . {site.certification.accreditation}.
              </p>
            )}

            <p>
              {site.ingredients} It is a home kitchen, so nothing we make is
              allergen-free. Tell us about any allergy when you request your
              cake.
            </p>
          </div>
        </div>
      </section>

      <section className={`section band ${styles.final}`}>
        <div className={`container ${styles.finalInner}`}>
          <Crest size={96} variant="seal" on="currant" />
          <h2>We would love to bake for you.</h2>
          <Link
            href="/custom-orders"
            className="btn btn--onCurrant btn--large onCurrant"
            data-primary-cta
          >
            Request a cake
          </Link>
        </div>
      </section>
    </>
  )
}
