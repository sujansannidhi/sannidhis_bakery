'use client'

import {
  Component,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactElement,
  type ReactNode,
} from 'react'
import dynamic from 'next/dynamic'
import styles from './Hero.module.css'

/**
 * three.js, react-three-fiber and the scene are one lazy chunk. None of it is
 * in the page's first load, and none of it is requested at all unless the
 * checks in HeroCake pass.
 */
const CakeScene = dynamic(() => import('./CakeScene'), { ssr: false })

function webglAvailable(): boolean {
  try {
    const canvas = document.createElement('canvas')
    return Boolean(canvas.getContext('webgl2') ?? canvas.getContext('webgl'))
  } catch {
    return false
  }
}

/** Runs once the page has fully loaded and the browser has a quiet moment. */
function whenIdle(run: () => void): () => void {
  let cancelled = false
  const go = (): void => {
    if (!cancelled) run()
  }
  const schedule = (): void => {
    if ('requestIdleCallback' in window) {
      window.requestIdleCallback(go, { timeout: 2500 })
    } else {
      setTimeout(go, 1200)
    }
  }
  if (document.readyState === 'complete') schedule()
  else window.addEventListener('load', schedule, { once: true })
  return () => {
    cancelled = true
    window.removeEventListener('load', schedule)
  }
}

/** A failed model or a lost WebGL context must leave the photograph, not a hole. */
class SceneBoundary extends Component<
  { onError: () => void; children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false }

  static getDerivedStateFromError(): { failed: boolean } {
    return { failed: true }
  }

  componentDidCatch(): void {
    this.props.onError()
  }

  render(): ReactNode {
    return this.state.failed ? null : this.props.children
  }
}

export function HeroCake({ src }: { src: string }): ReactElement | null {
  const holder = useRef<HTMLDivElement>(null)
  const [enabled, setEnabled] = useState(false)
  const [ready, setReady] = useState(false)

  /** The hero falls back to its short, photo-only form. */
  const standDown = useCallback((): void => {
    setEnabled(false)
    setReady(false)
    holder.current?.closest<HTMLElement>('[data-hero]')?.setAttribute('data-model', 'false')
  }, [])

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (reduced.matches || !webglAvailable()) {
      // Nothing has been switched on yet, so only the layout needs telling.
      holder.current?.closest<HTMLElement>('[data-hero]')?.setAttribute('data-model', 'false')
      return
    }
    const cancel = whenIdle(() => setEnabled(true))
    const onChange = (): void => {
      if (reduced.matches) standDown()
    }
    reduced.addEventListener('change', onChange)
    return () => {
      cancel()
      reduced.removeEventListener('change', onChange)
    }
  }, [standDown])

  /** 0 at the top of the hero, 1 when its sticky stage is about to release. */
  const getProgress = useCallback((): number => {
    const hero = holder.current?.closest<HTMLElement>('[data-hero]')
    if (!hero) return 0
    const rect = hero.getBoundingClientRect()
    const travel = rect.height - window.innerHeight
    if (travel <= 0) return 0
    return Math.min(1, Math.max(0, -rect.top / travel))
  }, [])

  return (
    <div ref={holder} className={styles.canvas} data-ready={ready} aria-hidden="true">
      {enabled && (
        <SceneBoundary onError={standDown}>
          <CakeScene src={src} getProgress={getProgress} onReady={() => setReady(true)} />
        </SceneBoundary>
      )}
    </div>
  )
}
