'use client'

import { useEffect, useState, type ReactElement } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import styles from './StickyCta.module.css'

/**
 * The "Request a cake" bar that stays at the bottom of the screen on phones.
 *
 * Most visitors arrive from Instagram on a phone and scroll a long way, so the
 * one action the site exists for is always one thumb away.
 *
 * Two cases where it steps aside, because a second identical button is noise:
 *   - on the request form itself, where it would link to the page you are on
 *   - while a page's own main "Request a cake" button is on screen (any element
 *     marked data-primary-cta), such as the hero button on the home page
 */
export function StickyCta(): ReactElement | null {
  const pathname = usePathname()
  const onForm = pathname === '/custom-orders'
  const [covered, setCovered] = useState(true)

  useEffect(() => {
    if (onForm) return

    document.body.dataset.stickyCta = 'on'
    const targets = Array.from(
      document.querySelectorAll<HTMLElement>('[data-primary-cta]')
    )

    if (targets.length === 0) {
      // No main button on this page: show the bar on the next frame.
      const frame = requestAnimationFrame(() => setCovered(false))
      return () => {
        cancelAnimationFrame(frame)
        delete document.body.dataset.stickyCta
      }
    }

    const visible = new Set<Element>()
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) visible.add(entry.target)
        else visible.delete(entry.target)
      }
      setCovered(visible.size > 0)
    })
    targets.forEach((t) => observer.observe(t))

    return () => {
      observer.disconnect()
      delete document.body.dataset.stickyCta
    }
  }, [onForm, pathname])

  if (onForm) return null

  return (
    <div className={styles.bar} data-hidden={covered} aria-hidden={covered}>
      <Link
        href="/custom-orders"
        className={`btn ${styles.button}`}
        tabIndex={covered ? -1 : undefined}
      >
        Request a cake
      </Link>
    </div>
  )
}
