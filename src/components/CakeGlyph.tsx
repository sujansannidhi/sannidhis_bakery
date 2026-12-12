import type { ReactElement } from 'react'

/** Widths in drawing units, in proportion to the real cake sizes. */
const SHAPES: Record<string, { tiers: number[] }> = {
  '6-round': { tiers: [48] },
  '8-round': { tiers: [64] },
  '10-round': { tiers: [80] },
  '2-tier': { tiers: [64, 48] },
}

const TIER_H = 34

/**
 * A small line drawing of a cake, to scale with its neighbours, so the size
 * guide can be read at a glance: a 10" cake is visibly wider than a 6", and the
 * two-tier is visibly two. Decorative; the size and servings are in the text
 * beside it.
 */
export function CakeGlyph({
  id,
  className,
}: {
  id: string
  className?: string
}): ReactElement | null {
  const shape = SHAPES[id]
  if (!shape) return null

  const centre = 50
  const base = 92

  return (
    <svg
      className={className}
      viewBox="0 18 100 80"
      aria-hidden="true"
      focusable="false"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {/* The board the cake sits on. */}
      <path d={`M${centre - 46} ${base + 3} H${centre + 46}`} stroke="var(--gold)" strokeWidth="1.5" />

      {shape.tiers.map((width, i) => {
        const bottom = base - i * TIER_H
        const top = bottom - TIER_H
        const left = centre - width / 2
        const right = centre + width / 2
        const scallops = Math.round(width / 8)
        const step = width / scallops
        // A soft piped edge along the top of each tier.
        const cream = Array.from({ length: scallops }, (_, s) => {
          const x = left + s * step
          return `M${x} ${top + 5} q${step / 2} 7 ${step} 0`
        }).join(' ')

        return (
          <g key={width + '-' + i} stroke="var(--currant)" strokeWidth="1.5">
            <path
              d={`M${left} ${bottom} V${top + 4} q0 -4 4 -4 H${right - 4} q4 0 4 4 V${bottom} Z`}
              fill="var(--paper)"
            />
            <path d={cream} strokeWidth="1.1" />
          </g>
        )
      })}
    </svg>
  )
}
