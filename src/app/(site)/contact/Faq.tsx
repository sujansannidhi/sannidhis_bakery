'use client'

import { useState, type ReactElement } from 'react'
import type { FaqItem } from '@/lib/site'
import styles from './contact.module.css'

/**
 * The questions, as a button + region accordion: the pattern screen readers
 * handle best, and keyboard operable because each trigger is a real button.
 *
 * The questions and answers themselves live in src/content/site.json → faq, so
 * the owner can change a policy without touching this file. Every answer is
 * also in the page's HTML whether open or closed, so search engines read all
 * of them.
 */
export function Faq({ items }: { items: FaqItem[] }): ReactElement {
  const [open, setOpen] = useState<number | null>(0)

  return (
    <div className={styles.faq}>
      {items.map((item, i) => {
        const isOpen = open === i
        return (
          <div key={item.q} className={styles.faqItem}>
            <h3 className={styles.faqHeading}>
              <button
                type="button"
                className={styles.faqTrigger}
                aria-expanded={isOpen}
                aria-controls={`faq-panel-${i}`}
                id={`faq-trigger-${i}`}
                onClick={() => setOpen(isOpen ? null : i)}
              >
                <span>{item.q}</span>
                <span className={styles.faqMarker} data-open={isOpen} aria-hidden="true" />
              </button>
            </h3>
            <div
              id={`faq-panel-${i}`}
              role="region"
              aria-labelledby={`faq-trigger-${i}`}
              className={styles.faqPanel}
              hidden={!isOpen}
            >
              <p>{item.a}</p>
            </div>
          </div>
        )
      })}
    </div>
  )
}
