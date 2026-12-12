'use client'

import { Suspense, useEffect, useMemo, useRef, useState, type ReactElement } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import { Box3, MathUtils, Vector3, type Group } from 'three'

type Props = {
  src: string
  /** Scroll progress through the hero, 0 to 1. */
  getProgress: () => number
  onReady: () => void
}

/**
 * How much of the frame the model may fill, as a share of the visible width
 * and height. Below 1 so it has air around it and room to come closer on
 * scroll without touching the arch.
 */
const FILL = 0.8

/**
 * The cake itself. Whatever size and origin the GLB was exported with, it is
 * centred and scaled to fit, so swapping the file never needs a code change.
 *
 * Scroll drives three things at once: a three-quarter turn, a slow lift and a
 * slight move toward the camera. The values ease toward their targets rather
 * than snapping, so a flick of the thumb still reads as one smooth motion.
 */
function Cake({ src, getProgress, onReady }: Props): ReactElement {
  // Second argument: Draco decoder (fetched only if the file is Draco
  // compressed). Third: Meshopt decoder, which is bundled.
  const { scene } = useGLTF(src, true, true)
  const group = useRef<Group>(null)
  const eased = useRef(0)

  // The visible area at the model's depth, in world units. It changes with
  // the shape of the frame, so a wide cake still fits a narrow phone arch.
  const viewport = useThree((state) => state.viewport)

  const { scale, offset } = useMemo(() => {
    const box = new Box3().setFromObject(scene)
    const size = box.getSize(new Vector3())
    const centre = box.getCenter(new Vector3())
    // The cake turns, so its footprint is whichever of width and depth is larger.
    const across = Math.max(size.x, size.z) || 1
    const fit = Math.min((viewport.width * FILL) / across, (viewport.height * FILL) / (size.y || 1))
    return { scale: fit, offset: centre.multiplyScalar(-1) }
  }, [scene, viewport.width, viewport.height])

  useEffect(() => {
    onReady()
  }, [onReady])

  useFrame((state, delta) => {
    const node = group.current
    if (!node) return
    eased.current = MathUtils.damp(eased.current, getProgress(), 4, delta)
    const p = eased.current
    // A very slow idle turn so the cake is alive before the first scroll.
    const idle = state.clock.elapsedTime * 0.12
    node.rotation.y = -0.5 + idle + p * Math.PI * 1.5
    node.position.y = 0.02 + p * 0.22
    node.position.z = p * 0.7
    node.rotation.x = 0.08 - p * 0.05
  })

  return (
    <group ref={group}>
      <group scale={scale}>
        <primitive object={scene} position={offset} />
      </group>
    </group>
  )
}

/**
 * The canvas. Lit with plain lights rather than an HDR environment map, which
 * would be another network request before anything appears. Rendering stops
 * whenever the hero is off screen or the tab is hidden.
 */
export default function CakeScene({ src, getProgress, onReady }: Props): ReactElement {
  const wrap = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(true)

  useEffect(() => {
    const el = wrap.current
    if (!el) return
    const observer = new IntersectionObserver(([entry]) => setActive(entry.isIntersecting))
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <div ref={wrap} style={{ position: 'absolute', inset: 0 }}>
      <Canvas
        dpr={[1, 1.75]}
        frameloop={active ? 'always' : 'never'}
        camera={{ position: [0, 0.55, 5.2], fov: 30 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      >
        <hemisphereLight args={['#fff8ee', '#a8727c', 1.9]} />
        <directionalLight position={[3, 5, 4]} intensity={2.0} color="#fff6e6" />
        <directionalLight position={[-2, 1.5, 5]} intensity={0.9} color="#ffffff" />
        <directionalLight position={[-4, 2, -2]} intensity={0.7} color="#f6dde2" />
        <Suspense fallback={null}>
          <Cake src={src} getProgress={getProgress} onReady={onReady} />
        </Suspense>
      </Canvas>
    </div>
  )
}
