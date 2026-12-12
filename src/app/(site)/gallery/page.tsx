import type { Metadata } from 'next'
import { Suspense, type ReactElement } from 'react'
import { GalleryBrowser } from './GalleryBrowser'
import { PageHead } from '@/components/PageHead'
import { categories, products } from '@/lib/products'
import { site } from '@/lib/site'

export const metadata: Metadata = {
  title: 'Cake gallery',
  description:
    'Custom fresh cream cakes in Frisco, TX: birthdays, baby showers, engagements, kids’ themes and fruit cakes, plus cookies, cake pops, strawberries and cupcakes. Every photo is a cake we made.',
  alternates: { canonical: '/gallery' },
}

export default async function GalleryPage(): Promise<ReactElement> {
  const [allProducts, allCategories] = await Promise.all([products(), categories()])

  return (
    <>
      <PageHead title="Gallery">
        <p>
          Every photo here is something we made in our home kitchen. Seen one
          you like? Tap it and ask for a cake like it.
        </p>
      </PageHead>

      <section className="section">
        <div className="container">
          {/* The filters live in the URL, which a client component reads. */}
          <Suspense fallback={null}>
            <GalleryBrowser
              products={allProducts}
              categories={allCategories}
              occasions={site.occasions}
            />
          </Suspense>
        </div>
      </section>
    </>
  )
}
