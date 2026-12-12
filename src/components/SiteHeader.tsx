'use client'

import { useEffect, useRef, useState, type ReactElement } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Crest } from './Crest'
import styles from './SiteHeader.module.css'

const NAV = [
  { href: '/gallery', label: 'Gallery' },
  { href: '/pricing', label: 'Pricing & menu' },
  { href: '/about', label: 'Our story' },
  { href: '/contact', label: 'Contact & FAQ' },
]

/**
 * The header is the site's ribbon: a slim currant strip that carries the one
 * line every page must say, then the crest, the wordmark and the way to order.
 * The strip scrolls away; the bar beneath it stays.
 */
export function SiteHeader({ promise }: { promise: string }): ReactElement {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const toggleRef = useRef<HTMLButtonElement>(null)

  // Close the mobile panel on navigation.
  const [lastPath, setLastPath] = useState(pathname)
  if (lastPath !== pathname) {
    setLastPath(pathname)
    setOpen(false)
  }

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') {
        setOpen(false)
        toggleRef.current?.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  const current = (href: string): 'page' | undefined =>
    pathname === href ? 'page' : undefined

  return (
    <>
      <p className={styles.strip}>{promise}</p>

      <header className={styles.header}>
        <div className={`container ${styles.inner}`}>
          <Link href="/" className={styles.brand}>
            <Crest size={40} className={styles.crest} />
            <span className={styles.wordmark}>Sannidhi&rsquo;s Bakery</span>
          </Link>

          <nav className={styles.nav} aria-label="Primary">
            {NAV.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                className={styles.link}
                aria-current={current(href)}
              >
                {label}
              </Link>
            ))}
          </nav>

          <Link href="/custom-orders" className={`btn ${styles.cta}`}>
            Request a cake
          </Link>

          <button
            ref={toggleRef}
            type="button"
            className={styles.toggle}
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen((v) => !v)}
          >
            <span className={styles.toggleBars} data-open={open} aria-hidden="true" />
            <span>{open ? 'Close' : 'Menu'}</span>
          </button>
        </div>

        {open && (
          <div id="mobile-nav" className={`container ${styles.panel}`}>
            <nav aria-label="Primary, mobile">
              {NAV.map(({ href, label }) => (
                <Link
                  key={href}
                  href={href}
                  className={styles.panelLink}
                  aria-current={current(href)}
                >
                  {label}
                </Link>
              ))}
            </nav>
            <Link href="/custom-orders" className={`btn btn--large ${styles.panelCta}`}>
              Request a cake
            </Link>
          </div>
        )}
      </header>
    </>
  )
}
