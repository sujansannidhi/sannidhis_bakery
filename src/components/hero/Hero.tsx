import type { ReactElement } from 'react'
import Link from 'next/link'
import { Photo } from '@/components/Photo'
import type { Product } from '@/lib/content'
import { HeroCake } from './HeroCake'
import styles from './Hero.module.css'

/** Where the 3D cake model lives. Put a GLB here and the hero picks it up. */
export const CAKE_MODEL_SRC = '/models/cake.glb'

/**
 * Whether public/models/cake.glb existed when the site was built. Worked out
 * in next.config.ts, because a page re-rendered on the server later cannot see
 * the public folder.
 */
const HAS_MODEL = process.env.NEXT_PUBLIC_CAKE_MODEL === '1'

type Props = {
  headline: string
  promise: string
  /** The still photograph. Always rendered: it is the first paint and the fallback. */
  poster: Product
  facts: string[]
}

/**
 * The home hero.
 *
 * The photograph is in the HTML from the first byte and is the largest paint.
 * If a 3D cake model is present, three.js is fetched after the page has loaded
 * and the model fades in over the photograph, turning as the visitor scrolls
 * through a taller, sticky hero. If the model is missing, WebGL is unavailable
 * or the visitor prefers reduced motion, nothing else loads and the photograph
 * simply stays. The hero is never blank.
 */
export function Hero({ headline, promise, poster, facts }: Props): ReactElement {
  return (
    <section
      className={`band band--deep ${styles.hero}`}
      data-model={HAS_MODEL ? 'true' : 'false'}
      data-hero
    >
      <div className={styles.stage}>
        <div className={`container ${styles.inner}`}>
          <div className={styles.visual}>
            <div className={styles.frame}>
              <Photo
                image={poster.image}
                alt={poster.alt}
                className={styles.poster}
                sizes="(min-width: 900px) 40vw, 270px"
                ratio={0.8}
                focal="center 42%"
                priority
              />
              {HAS_MODEL && <HeroCake src={CAKE_MODEL_SRC} />}
            </div>
          </div>

          <div className={styles.copy}>
            <h1 className={styles.title}>{headline}</h1>
            <p className={styles.promise}>{promise}</p>
            <Link
              href="/custom-orders"
              className={`btn btn--onCurrant btn--large onCurrant ${styles.cta}`}
              data-primary-cta
            >
              Request a cake
            </Link>
            <ul className={styles.facts}>
              {facts.map((fact) => (
                <li key={fact}>{fact}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}
