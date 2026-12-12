import type { ReactElement, ReactNode } from 'react'
import styles from './PageHead.module.css'

type Props = {
  title: string
  /** One or two plain sentences under the title. */
  children?: ReactNode
}

/**
 * The opening band of every inner page: deep currant, a gold keyline frame set
 * inside it, the page title and a short introduction. The home page has its own
 * hero and does not use this.
 */
export function PageHead({ title, children }: Props): ReactElement {
  return (
    <header className={`band ${styles.head}`}>
      <div className={`container ${styles.inner}`}>
        <span className="ornament" aria-hidden="true">
          <span />
        </span>
        <h1 className={styles.title}>{title}</h1>
        {children && <div className={styles.lede}>{children}</div>}
      </div>
    </header>
  )
}
