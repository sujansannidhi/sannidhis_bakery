import type { ReactElement } from 'react'
import Link from 'next/link'
import styles from './page.module.css'
import { site, dollars } from '@/lib/site'
import { KITCHEN_ALT, KITCHEN_IMAGE } from '@/lib/kitchen'
import { Photo } from '@/components/Photo'
import { Reveal } from '@/components/Reveal'
import { Reviews } from '@/components/Reviews'
import { Crest } from '@/components/Crest'
import { Hero } from '@/components/hero/Hero'
import { CakeGlyph } from '@/components/CakeGlyph'
import { getReviews } from '@/lib/content'
import { byId, byIdOrNull, categories, featured } from '@/lib/products'

/** "Vanilla or Chocolate" → "Vanilla or chocolate": lists read as a sentence. */
function sentence(text: string): string {
  const lower = text.toLowerCase()
  return lower.charAt(0).toUpperCase() + lower.slice(1)
}

/** The gold rule that opens a section. Decorative. */
function Ornament(): ReactElement {
  return (
    <span className="ornament" aria-hidden="true">
      <span />
    </span>
  )
}

export default async function HomePage(): Promise<ReactElement> {
  const [poster, allCategories, reviews, flagged] = await Promise.all([
    byId(site.hero.poster),
    categories(),
    getReviews(),
    featured(),
  ])

  // The six named in site.json, in that order. If the owner removes one in the
  // admin, the row is topped up from whatever is flagged as featured, so it
  // never comes up short.
  const named = (await Promise.all(site.home.featured.map(byIdOrNull))).filter(
    (p) => p !== null
  )
  const namedIds = new Set(named.map((p) => p.id))
  const featuredCakes = [
    ...named,
    ...flagged.filter((p) => !namedIds.has(p.id) && p.id !== poster.id),
  ].slice(0, 6)

  const occasions = (
    await Promise.all(
      site.occasions.map(async (occasion) => ({
        occasion,
        cover: await byIdOrNull(occasion.cover),
      }))
    )
  ).filter((o) => o.cover !== null)

  // Everything that is not a cake: cookies, cake pops, strawberries, cupcakes.
  const alsoMade = (
    await Promise.all(
      allCategories
        .filter((c) => c.id !== 'cakes')
        .map(async (category) => ({
          category,
          cover: category.cover ? await byIdOrNull(category.cover) : null,
        }))
    )
  ).filter((c) => c.cover !== null)

  const smallest = site.prices.sizes[0]
  const storyOpening = (site.story ?? '').split(/\n\n+/).slice(0, 2)
  const occasionName = (id: string | undefined): string | undefined =>
    site.occasions.find((o) => o.id === id)?.name

  return (
    <>
      {/* ── 1. Hero ─────────────────────────────────────────────────────── */}
      <Hero
        headline={site.hero.headline}
        promise={site.hero.sub}
        poster={poster}
        facts={[
          `From ${dollars(smallest.from)}`,
          'Pickup in Frisco, TX',
          `${site.leadTime.cakes}’ notice`,
        ]}
      />

      {/* ── 2. Why us ───────────────────────────────────────────────────── */}
      <section className="section">
        <div className="container">
          <Reveal as="div" className="sectionHead">
            <Ornament />
            <h2>Why families order from us</h2>
          </Reveal>
          <ul className={styles.why}>
            {site.whyUs.map((item, i) => (
              <Reveal as="li" key={item.title} delay={i * 70} className={styles.whyCard}>
                <h3 className={styles.whyTitle}>{item.title}</h3>
                <p>{item.body}</p>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      {/* ── 3. Featured cakes ───────────────────────────────────────────── */}
      <section className="section section--shelf">
        <div className="container">
          <Reveal as="div" className={`sectionHead ${styles.headRow}`}>
            <div>
              <Ornament />
              <h2>Cakes we have made</h2>
            </div>
            <Link href="/gallery" className="btn btn--quiet">
              See the whole gallery
            </Link>
          </Reveal>

          <ul className={styles.featured}>
            {featuredCakes.map((product, i) => (
              <Reveal as="li" key={product.id} delay={(i % 3) * 70}>
                <Link href={`/gallery?photo=${product.id}`} className={styles.cake}>
                  <Photo
                    image={product.image}
                    alt={product.alt}
                    className={styles.cakePhoto}
                    ratio={0.8}
                    focal="center 40%"
                    sizes="(min-width: 900px) 30vw, 46vw"
                  />
                  <span className={styles.cakeName}>{product.name}</span>
                  {occasionName(product.occasions?.[0]) && (
                    <span className={styles.cakeMeta}>
                      {occasionName(product.occasions?.[0])}
                    </span>
                  )}
                </Link>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      {/* ── 4. Shop by occasion ─────────────────────────────────────────── */}
      <section className="section">
        <div className="container">
          <Reveal as="div" className="sectionHead">
            <Ornament />
            <h2>Shop by occasion</h2>
            <p>Pick the moment. We will show you cakes we have made for it.</p>
          </Reveal>
        </div>

        {/* On a phone this row scrolls sideways and runs to the screen edge. */}
        <ul className={styles.occasions}>
          {occasions.map(({ occasion, cover }) => (
            <li key={occasion.id} className={styles.occasionItem}>
              <Link
                href={`/gallery?occasion=${occasion.id}`}
                className={styles.occasion}
              >
                {cover && (
                  <Photo
                    image={cover.image}
                    alt=""
                    className={styles.occasionPhoto}
                    ratio={0.68}
                    focal="center 38%"
                    sizes="(min-width: 1000px) 19vw, (min-width: 600px) 40vw, 64vw"
                  />
                )}
                <span className={styles.occasionPlate}>
                  <span className={styles.occasionName}>{occasion.name}</span>
                  <span className={styles.occasionLine}>{occasion.line}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* ── 5. How ordering works ───────────────────────────────────────── */}
      <section className="section band">
        <div className="container">
          <Reveal as="div" className="sectionHead">
            <Ornament />
            <h2>How ordering works</h2>
          </Reveal>

          <ol className={styles.steps}>
            {site.orderSteps.map((step) => (
              <li key={step.n} className={styles.step}>
                <span className={styles.stepNumber} aria-hidden="true">
                  {step.n}
                </span>
                <h3 className={styles.stepTitle}>{step.title}</h3>
                <p>{step.body}</p>
              </li>
            ))}
          </ol>

          <p className={styles.terms}>
            {site.paymentTerms} {site.fulfilment.note}
          </p>
        </div>
      </section>

      {/* ── 6. Build your cake ──────────────────────────────────────────── */}
      <section className="section">
        <div className="container">
          <Reveal as="div" className={`sectionHead ${styles.headRow}`}>
            <div>
              <Ornament />
              <h2>Build your cake</h2>
              <p>Four choices. We help with every one of them.</p>
            </div>
            <Link href="/pricing" className="btn btn--quiet">
              See pricing and menu
            </Link>
          </Reveal>

          <div className={styles.build}>
            <div className={`${styles.buildBlock} ${styles.buildSizes}`}>
              <h3 className={styles.buildTitle}>
                <span className={styles.buildStep}>1</span> Size
              </h3>
              <ul className={styles.sizes}>
                {site.prices.sizes.map((size) => (
                  <li key={size.id} className={styles.size}>
                    <CakeGlyph id={size.id} className={styles.sizeGlyph} />
                    <span className={styles.sizeName}>{size.size}</span>
                    <span className={styles.sizeServes}>Serves {size.serves}</span>
                    <span className="fromPrice">
                      starting at <strong>{dollars(size.from)}</strong>
                    </span>
                  </li>
                ))}
              </ul>
              <p className={styles.buildNote}>{site.prices.maxTiersNote}</p>
            </div>

            <div className={styles.buildBlock}>
              <h3 className={styles.buildTitle}>
                <span className={styles.buildStep}>2</span> Cream
              </h3>
              <ul className={styles.options}>
                {site.cream.map((cream) => (
                  <li key={cream.id}>
                    <strong>{cream.name}</strong>
                    <span>{cream.note}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className={styles.buildBlock}>
              <h3 className={styles.buildTitle}>
                <span className={styles.buildStep}>3</span> Flavor and filling
              </h3>
              <ul className={styles.options}>
                <li>
                  <strong>{sentence(site.flavors.join(' or '))} sponge</strong>
                  <span>{site.flavorsNote}</span>
                </li>
                <li>
                  <strong>
                    {sentence(site.fillings.included.join(' or '))}
                  </strong>
                  <span>
                    Included. {sentence(site.fillings.premium.join(', '))} and other premium
                    fillings are {site.fillings.premiumPrice}.
                  </span>
                </li>
              </ul>
            </div>

            <div className={styles.buildBlock}>
              <h3 className={styles.buildTitle}>
                <span className={styles.buildStep}>4</span> Topper
              </h3>
              <ul className={styles.options}>
                {site.toppers.map((topper) => (
                  <li key={topper.id}>
                    <strong>{topper.id === 'own' ? 'Bring your own' : 'We source one for you'}</strong>
                    <span>{topper.note}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <p className={styles.basis}>{site.prices.basis}</p>
        </div>
      </section>

      {/* ── 7. Reviews ──────────────────────────────────────────────────── */}
      {/* Renders only when real reviews exist. Managed in Admin → Reviews. */}
      {reviews.length > 0 && (
        <section className="section section--shelf">
          <div className="container">
            <Reveal as="div" className="sectionHead">
              <Ornament />
              <h2>What families say</h2>
            </Reveal>
            <Reviews items={reviews} />
          </div>
        </section>
      )}

      {/* ── 8. Our story ────────────────────────────────────────────────── */}
      <section className={`section ${reviews.length > 0 ? '' : 'section--shelf'}`}>
        <div className="container">
          <div className={styles.story}>
            <Reveal className={styles.storyFigure}>
              <Photo
                image={KITCHEN_IMAGE}
                alt={KITCHEN_ALT}
                className={styles.storyPhoto}
                sizes="(min-width: 900px) 40vw, 90vw"
              />
            </Reveal>
            <div className={styles.storyBody}>
              <Ornament />
              <h2>Baked at home, like family.</h2>
              {storyOpening.map((para) => (
                <p key={para.slice(0, 24)}>{para}</p>
              ))}
              <Link href="/about" className="btn btn--quiet">
                Read our story
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── 9. Also from our kitchen ────────────────────────────────────── */}
      <section className="section">
        <div className="container">
          <Reveal as="div" className="sectionHead">
            <Ornament />
            <h2>Also from our kitchen</h2>
            <p>Small bakes for the same table, made to order like our cakes.</p>
          </Reveal>

          <ul className={styles.also}>
            {alsoMade.map(({ category, cover }, i) => (
              <Reveal as="li" key={category.id} delay={i * 60}>
                <Link href={`/gallery?type=${category.id}`} className={styles.alsoItem}>
                  {cover && (
                    <Photo
                      image={cover.image}
                      alt=""
                      className={styles.alsoPhoto}
                      ratio={1}
                      sizes="(min-width: 900px) 22vw, 46vw"
                    />
                  )}
                  <span className={styles.cakeName}>{category.name}</span>
                  <span className={styles.cakeMeta}>{category.line}</span>
                </Link>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      {/* ── 10. Final call ──────────────────────────────────────────────── */}
      <section className={`section band ${styles.final}`}>
        <div className={`container ${styles.finalInner}`}>
          <Crest size={96} variant="seal" on="currant" />
          <h2>Tell us about your moment.</h2>
          <p>
            Send the date and your idea. We reply with a design and a price
            before anything is booked.
          </p>
          <Link
            href="/custom-orders"
            className="btn btn--onCurrant btn--large onCurrant"
            data-primary-cta
          >
            Request a cake
          </Link>
          <a
            href={site.contact.instagramUrl}
            className="linkOnCurrant"
            target="_blank"
            rel="noopener noreferrer"
          >
            See more on Instagram @{site.contact.instagram}
          </a>
        </div>
      </section>
    </>
  )
}
