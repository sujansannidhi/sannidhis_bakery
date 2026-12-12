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

/**
 * Runs the first time the visitor does anything: moves the pointer, touches
 * the screen, scrolls or presses a key.
 *
 * The 3D scene is the heaviest thing on the page, and starting it while the
 * page is still loading makes the page slow to respond. Until that first
 * movement the photograph is shown, which is also what a visitor who never
 * interacts will see.
 */
const FIRST_MOVES = ['pointermove', 'pointerdown', 'touchstart', 'scroll', 'keydown'] as const

function onFirstInteraction(run: () => void): () => void {
  let done = false
  const stop = (): void => {
    for (const type of FIRST_MOVES) window.removeEventListener(type, go)
  }
  function go(): void {
    if (done) return
    done = true
    stop()
    run()
  }
  for (const type of FIRST_MOVES) window.addEventListener(type, go, { passive: true })
  return () => {
    done = true
    stop()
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
    const cancel = onFirstInteraction(() => setEnabled(true))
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
