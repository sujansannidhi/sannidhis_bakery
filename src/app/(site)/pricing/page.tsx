import type { Metadata } from 'next'
import type { ReactElement } from 'react'
import Link from 'next/link'
import { PageHead } from '@/components/PageHead'
import { CakeGlyph } from '@/components/CakeGlyph'
import { Photo } from '@/components/Photo'
import { site, dollars } from '@/lib/site'
import { byIdOrNull, categories } from '@/lib/products'
import styles from './pricing.module.css'

export const metadata: Metadata = {
  title: 'Pricing & menu',
  description:
    'Custom fresh cream cakes in Frisco, TX, starting at $65. Sizes and servings, flavors, fillings, buttercream and topper options, and what else we bake.',
  alternates: { canonical: '/pricing' },
}

export default async function PricingPage(): Promise<ReactElement> {
  const allCategories = await categories()
  const smallBakes = (
    await Promise.all(
      allCategories
        .filter((c) => c.id !== 'cakes')
        .map(async (category) => ({
          category,
          cover: category.cover ? await byIdOrNull(category.cover) : null,
        }))
    )
  ).filter((c) => c.cover !== null)

  return (
    <>
      <PageHead title="Pricing & menu">
        <p>
          Every cake is made to order, so we quote each design. These are our
          starting prices, and what is included in them.
        </p>
      </PageHead>

      {/* ── Sizes and prices ─────────────────────────────────────────────── */}
      <section className="section">
        <div className="container">
          <div className="sectionHead">
            <span className="ornament" aria-hidden="true">
              <span />
            </span>
            <h2>Cake sizes and starting prices</h2>
            <p>{site.prices.basis}</p>
          </div>

          <table className={styles.table}>
            <caption className="visually-hidden">
              Cake sizes, how many people each serves, and the starting price
            </caption>
            <thead>
              <tr>
                <th scope="col">Size</th>
                <th scope="col">Serves</th>
                <th scope="col">Starting at</th>
              </tr>
            </thead>
            <tbody>
              {site.prices.sizes.map((size) => (
                <tr key={size.id}>
                  <th scope="row">
                    <span className={styles.sizeCell}>
                      <CakeGlyph id={size.id} className={styles.glyph} />
                      <span>{size.size}</span>
                    </span>
                  </th>
                  <td>{size.serves}</td>
                  <td className={styles.price}>{dollars(size.from)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <p className={styles.tiers}>
            <strong>{site.prices.maxTiersNote}</strong> For a bigger party, ask
            us about a two-tier cake with cupcakes or cake pops alongside.
          </p>
        </div>
      </section>

      {/* ── What goes in ─────────────────────────────────────────────────── */}
      <section className="section section--shelf">
        <div className="container">
          <div className="sectionHead">
            <span className="ornament" aria-hidden="true">
              <span />
            </span>
            <h2>What goes into your cake</h2>
          </div>

          <div className={styles.menu}>
            <div className={styles.menuBlock}>
              <h3>Cream</h3>
              <dl className={styles.lines}>
                {site.cream.map((cream) => (
                  <div key={cream.id}>
                    <dt>{cream.name}</dt>
                    <dd>
                      {cream.upcharge ? `from +${dollars(site.prices.buttercream.single)}` : 'Included'}
                    </dd>
                  </div>
                ))}
              </dl>
              <p>
                Fresh cream is what we are known for. It is light and not too
                sweet. Buttercream is firmer and sweeter. It is{' '}
                +{dollars(site.prices.buttercream.single)} on a single tier and{' '}
                +{dollars(site.prices.buttercream.twoTier)} on a two-tier.
              </p>
            </div>

            <div className={styles.menuBlock}>
              <h3>Flavors</h3>
              <dl className={styles.lines}>
                {site.flavors.map((flavor) => (
                  <div key={flavor}>
                    <dt>{flavor}</dt>
                    <dd>Included</dd>
                  </div>
                ))}
              </dl>
              <p>{site.flavorsNote}</p>
            </div>

            <div className={styles.menuBlock}>
              <h3>Fillings</h3>
              <dl className={styles.lines}>
                {site.fillings.included.map((filling) => (
                  <div key={filling}>
                    <dt>{filling}</dt>
                    <dd>Included</dd>
                  </div>
                ))}
                {site.fillings.premium.map((filling) => (
                  <div key={filling}>
                    <dt>{filling}</dt>
                    <dd>{site.fillings.premiumPrice}</dd>
                  </div>
                ))}
              </dl>
              <p>Ask about other premium fillings. They are {site.fillings.premiumPrice} too.</p>
            </div>

            <div className={styles.menuBlock}>
              <h3>Toppers</h3>
              <dl className={styles.lines}>
                <div>
                  <dt>You bring one</dt>
                  <dd>Free</dd>
                </div>
                <div>
                  <dt>We source one</dt>
                  <dd>Price varies</dd>
                </div>
              </dl>
              <p>If we source a topper, we tell you the cost with your quote.</p>
            </div>
          </div>
        </div>
      </section>

      {/* ── Paying and pickup ────────────────────────────────────────────── */}
      <section className="section band">
        <div className={`container ${styles.terms}`}>
          <div>
            <h2 className={styles.termsTitle}>Paying</h2>
            <p>
              {site.paymentTerms} {site.payment}
            </p>
          </div>
          <div>
            <h2 className={styles.termsTitle}>Pickup</h2>
            <p>{site.fulfilment.note} We agree a time when we confirm your order.</p>
          </div>
          <div>
            <h2 className={styles.termsTitle}>Notice</h2>
            <p>
              Please order {site.leadTime.cakes} ahead.
              {site.leadTime.minDays !== null &&
                ` ${site.leadTime.minDays} days is the minimum.`}
            </p>
          </div>
        </div>
      </section>

      {/* ── Small bakes ──────────────────────────────────────────────────── */}
      <section className="section">
        <div className="container">
          <div className="sectionHead">
            <span className="ornament" aria-hidden="true">
              <span />
            </span>
            <h2>Also from our kitchen</h2>
            <p>
              We quote these by the dozen. Tell us how many you need and what
              they are for.
            </p>
          </div>

          <ul className={styles.bakes}>
            {smallBakes.map(({ category, cover }) => (
              <li key={category.id}>
                <Link href={`/gallery?type=${category.id}`} className={styles.bake}>
                  {cover && (
                    <Photo
                      image={cover.image}
                      alt=""
                      ratio={1}
                      className={styles.bakePhoto}
                      sizes="(min-width: 900px) 22vw, 46vw"
                    />
                  )}
                  <span className={styles.bakeName}>{category.name}</span>
                  <span className={styles.bakeLine}>{category.line}</span>
                </Link>
              </li>
            ))}
          </ul>

          <div className={styles.cta}>
            <Link href="/custom-orders" className="btn btn--large" data-primary-cta>
              Request a cake
            </Link>
            <Link href="/contact#faq" className="btn btn--quiet">
              Read the common questions
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}
