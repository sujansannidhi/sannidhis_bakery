import type { Metadata } from 'next'
import { Suspense, type ReactElement } from 'react'
import { OrderForm } from './OrderForm'
import { PageHead } from '@/components/PageHead'
import { Photo } from '@/components/Photo'
import { site, dollars } from '@/lib/site'
import { byIdOrNull, categories, products } from '@/lib/products'
import styles from './order.module.css'

export const metadata: Metadata = {
  title: 'Request a cake',
  description:
    'Request a custom fresh cream cake in Frisco, TX. Tell us the date, the occasion and your idea, and we reply with a design and a quote. Pickup only.',
  alternates: { canonical: '/custom-orders' },
}

/**
 * Three photographs so people can see what they are asking for. Fixed to a
 * square here, so each carries a focal point that keeps the cake in frame.
 */
const PROOF = [
  { id: 'oh-baby-balloons', focal: 'center 45%' },
  { id: 'just-engaged', focal: 'center 40%' },
  { id: 'match-day', focal: 'center 38%' },
]

export default async function RequestPage(): Promise<ReactElement> {
  const [allProducts, allCategories, proof] = await Promise.all([
    products(),
    categories(),
    Promise.all(
      PROOF.map(async ({ id, focal }) => ({ product: await byIdOrNull(id), focal }))
    ),
  ])

  return (
    <>
      <PageHead title="Request a cake">
        <p>
          Tell us about your moment. This takes about two minutes, and nothing
          is booked by sending it. We reply with a design and a price first.
        </p>
      </PageHead>

      <section className="section">
        <div className="container">
          <div className={styles.layout}>
            <div className={styles.formColumn}>
              <Suspense fallback={null}>
                <OrderForm products={allProducts} categories={allCategories} />
              </Suspense>
            </div>

            <aside className={styles.aside} aria-label="Good to know">
              <div className={styles.proof}>
                {proof.map(
                  ({ product, focal }) =>
                    product && (
                      <Photo
                        key={product.id}
                        image={product.image}
                        alt={product.alt}
                        sizes="(min-width: 1000px) 12vw, 30vw"
                        ratio={1}
                        focal={focal}
                      />
                    )
                )}
              </div>

              <dl className={styles.facts}>
                <div className={styles.fact}>
                  <dt>Pickup</dt>
                  <dd>{site.fulfilment.note}</dd>
                </div>
                <div className={styles.fact}>
                  <dt>Payment</dt>
                  <dd>
                    {site.paymentTerms} {site.payment}
                  </dd>
                </div>
                <div className={styles.fact}>
                  <dt>Notice</dt>
                  <dd>
                    Please order {site.leadTime.cakes} ahead.
                    {site.leadTime.minDays !== null &&
                      ` ${site.leadTime.minDays} days is the minimum.`}
                  </dd>
                </div>
                <div className={styles.fact}>
                  <dt>Starting at</dt>
                  <dd>
                    <ul className={styles.priceList}>
                      {site.prices.sizes.map((size) => (
                        <li key={size.id}>
                          <span>{size.size}</span>
                          <span>{dollars(size.from)}</span>
                        </li>
                      ))}
                    </ul>
                    <span className={styles.factNote}>{site.prices.maxTiersNote}</span>
                  </dd>
                </div>
              </dl>
            </aside>
          </div>
        </div>
      </section>
    </>
  )
}
