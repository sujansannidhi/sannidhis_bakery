'use client'

import { Suspense, useCallback, useMemo, useState, type ReactElement } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { UrlQuery } from '@/components/UrlQuery'
import { Photo } from '@/components/Photo'
import { ProductModal } from '@/components/ProductModal'
import type { Category, Product } from '@/lib/content'
import type { Occasion } from '@/lib/site'
import styles from './gallery.module.css'

type Props = {
  products: Product[]
  categories: Category[]
  occasions: Occasion[]
}

/**
 * The gallery: every photograph, filterable two ways.
 *
 *   ?occasion=baby     what it was made for
 *   ?type=cookies      what it is
 *   ?photo=just-engaged  opens that photograph
 *
 * All three live in the URL rather than in component state, so a filtered view
 * can be shared, the home page can link straight to "Baby showers", and the
 * back button closes a photograph instead of leaving the page.
 *
 * The grid is a column layout that keeps each photograph's own shape. The
 * source photos come in many aspect ratios, and a uniform grid would crop into
 * the cakes.
 */
export function GalleryBrowser({ products, categories, occasions }: Props): ReactElement {
  const router = useRouter()
  const pathname = usePathname()
  // Starts empty (everything shown), then follows the address bar.
  const [query, setQuery] = useState('')
  const params = useMemo(() => new URLSearchParams(query), [query])

  const occasion = params.get('occasion') ?? 'all'
  const type = params.get('type') ?? 'all'
  const active = products.find((p) => p.id === params.get('photo')) ?? null

  const setParam = useCallback(
    (key: string, value: string | null, mode: 'push' | 'replace' = 'replace'): void => {
      const next = new URLSearchParams(params.toString())
      if (value === null || value === 'all') next.delete(key)
      else next.set(key, value)
      const query = next.toString()
      const url = query ? `${pathname}?${query}` : pathname
      if (mode === 'push') router.push(url, { scroll: false })
      else router.replace(url, { scroll: false })
    },
    [params, pathname, router]
  )

  const visible = useMemo(
    () =>
      products.filter(
        (p) =>
          (type === 'all' || p.category === type) &&
          (occasion === 'all' || (p.occasions ?? []).includes(occasion))
      ),
    [products, type, occasion]
  )

  // Only offer a filter that has something behind it.
  const usedOccasions = occasions.filter((o) =>
    products.some((p) => (p.occasions ?? []).includes(o.id))
  )
  const usedCategories = categories.filter((c) =>
    products.some((p) => p.category === c.id)
  )

  const filtered = occasion !== 'all' || type !== 'all'

  return (
    <>
      <Suspense fallback={null}>
        <UrlQuery onChange={setQuery} />
      </Suspense>

      <div className={styles.filters}>
        <FilterRow
          label="Occasion"
          value={occasion}
          options={usedOccasions.map((o) => ({ id: o.id, name: o.name }))}
          onChange={(id) => setParam('occasion', id)}
        />
        <FilterRow
          label="Type"
          value={type}
          options={usedCategories.map((c) => ({ id: c.id, name: c.name }))}
          onChange={(id) => setParam('type', id)}
        />
      </div>

      <p className={styles.count} role="status">
        {visible.length} {visible.length === 1 ? 'photo' : 'photos'}
        {filtered && (
          <>
            {' '}
            <Link href={pathname} scroll={false} className={styles.clear}>
              Show everything
            </Link>
          </>
        )}
      </p>

      {visible.length === 0 ? (
        <div className={styles.empty}>
          <p>We have not posted a photo that fits both of those yet.</p>
          <p>
            We may still have made one. <Link href="/custom-orders">Tell us your idea</Link>{' '}
            and we will let you know.
          </p>
        </div>
      ) : (
        <ul className={styles.grid}>
          {visible.map((product) => (
            <li key={product.id} className={styles.item}>
              <button
                type="button"
                className={styles.itemButton}
                onClick={() => setParam('photo', product.id, 'push')}
              >
                <Photo
                  image={product.image}
                  alt={product.alt}
                  className={styles.itemPhoto}
                  sizes="(min-width: 1100px) 30vw, (min-width: 640px) 45vw, 46vw"
                />
                <span className={styles.itemName}>{product.name}</span>
              </button>
            </li>
          ))}
        </ul>
      )}

      <ProductModal product={active} onClose={() => setParam('photo', null)} />
    </>
  )
}

function FilterRow({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: string
  options: { id: string; name: string }[]
  onChange: (id: string) => void
}): ReactElement {
  return (
    <div className={styles.filterRow} role="group" aria-label={`Filter by ${label.toLowerCase()}`}>
      <span className={styles.filterLabel}>{label}</span>
      <div className={styles.chips}>
        {[{ id: 'all', name: 'All' }, ...options].map((option) => (
          <button
            key={option.id}
            type="button"
            className={styles.chip}
            aria-pressed={value === option.id}
            onClick={() => onChange(option.id)}
          >
            {option.name}
          </button>
        ))}
      </div>
    </div>
  )
}
