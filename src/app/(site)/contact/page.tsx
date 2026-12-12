import type { Metadata } from 'next'
import type { ReactElement } from 'react'
import Link from 'next/link'
import { PageHead } from '@/components/PageHead'
import { site, telHref, type FaqItem } from '@/lib/site'
import { Faq } from './Faq'
import styles from './contact.module.css'

export const metadata: Metadata = {
  title: 'Contact & FAQ',
  description:
    'Contact Sannidhi’s Bakery in Frisco, TX, and read answers about lead time, pickup, payment, fresh cream care, toppers and allergens for our custom fresh cream cakes.',
  alternates: { canonical: '/contact' },
}

/** The certificate answer is built from the record, so it can never go stale. */
function certificationItem(): FaqItem | null {
  const c = site.certification
  if (!c) return null
  const until = new Date(c.expires).toLocaleDateString('en-US', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  })
  return {
    q: 'Are you food handler certified?',
    a: `Yes. The person baking your order holds a ${c.name} certificate from ${c.issuer}, certificate number ${c.number}, valid to ${until}.`,
  }
}

export default function ContactPage(): ReactElement {
  const cert = certificationItem()
  const faq = cert ? [...site.faq, cert] : site.faq

  // The same questions, as structured data, so they can appear in search.
  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faq.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: { '@type': 'Answer', text: item.a },
    })),
  }

  return (
    <>
      <script
        type="application/ld+json"
        // Serialised from site.json, which only the owner can edit. "<" is
        // escaped so no answer can close the script element.
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(faqJsonLd).replace(/</g, '\\u003c'),
        }}
      />

      <PageHead title="Contact & FAQ">
        <p>
          For a cake, the request form is the fastest way. It asks for
          everything we need to give you a real answer. For anything else,
          message us.
        </p>
      </PageHead>

      <section className="section">
        <div className="container">
          <div className={styles.layout}>
            <div className={styles.details}>
              <h2 className={styles.detailsTitle}>Reach us</h2>

              <dl className={styles.list}>
                <div className={styles.detail}>
                  <dt>Instagram</dt>
                  <dd>
                    <a
                      href={site.contact.instagramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      @{site.contact.instagram}
                    </a>
                  </dd>
                </div>

                {site.contact.phone && (
                  <div className={styles.detail}>
                    <dt>Phone</dt>
                    <dd>
                      <a href={telHref(site.contact.phone)}>{site.contact.phone}</a>
                    </dd>
                  </div>
                )}

                {site.contact.email && (
                  <div className={styles.detail}>
                    <dt>Email</dt>
                    <dd>
                      <a href={`mailto:${site.contact.email}`}>{site.contact.email}</a>
                    </dd>
                  </div>
                )}

                <div className={styles.detail}>
                  <dt>Pickup</dt>
                  <dd>{site.fulfilment.note}</dd>
                </div>

                {site.hours && (
                  <div className={styles.detail}>
                    <dt>Hours</dt>
                    <dd>{site.hours}</dd>
                  </div>
                )}

                {site.payment && (
                  <div className={styles.detail}>
                    <dt>Payment</dt>
                    <dd>
                      {site.paymentTerms} {site.payment}
                    </dd>
                  </div>
                )}
              </dl>

              <Link href="/custom-orders" className="btn btn--large" data-primary-cta>
                Request a cake
              </Link>
            </div>

            <div id="faq" className={styles.faqWrap}>
              <span className="ornament" aria-hidden="true">
                <span />
              </span>
              <h2 className={styles.faqTitle}>Questions we get asked</h2>
              <Faq items={faq} />
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
