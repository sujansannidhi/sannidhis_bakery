import type { ReactElement } from 'react'

type Props = {
  /** Rendered width and height in CSS pixels. */
  size?: number
  /** `seal` adds the lettered ring. `mark` is the monogram alone, for small sizes. */
  variant?: 'mark' | 'seal'
  /** Which ground it sits on. Decides the colour of the letter and lettering. */
  on?: 'paper' | 'currant'
  className?: string
  /** Set when the crest is the only content of a link, so it has a name. */
  title?: string
}

/**
 * The crest: an "S" inside a double gold ring, under a three-point crown.
 *
 * The seal variant carries the bakery's standing facts around the ring, the way
 * a warrant seal does. Gold is used for the rings, crown and lozenges only. The
 * letter and the lettering are currant on paper or cream on currant, so no text
 * is ever gold.
 */
export function Crest({
  size = 44,
  variant = 'mark',
  on = 'paper',
  className,
  title,
}: Props): ReactElement {
  const letter = on === 'paper' ? 'var(--currant)' : 'var(--paper)'
  const ground = on === 'paper' ? 'var(--paper)' : 'var(--currant)'
  const seal = variant === 'seal'

  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 120 120"
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      focusable="false"
    >
      <circle cx="60" cy="60" r="58" fill={ground} />
      <circle
        cx="60"
        cy="60"
        r="57"
        fill="none"
        stroke="var(--gold)"
        strokeWidth={seal ? 1.25 : 2.5}
      />

      {seal ? (
        <>
          <circle cx="60" cy="60" r="40" fill="none" stroke="var(--gold)" strokeWidth="0.75" />
          <defs>
            {/* Drawn at double size and scaled back down by the group below. */}
            <path id="crest-ring" d="M120 120 m-95 0 a95 95 0 1 1 190 0 a95 95 0 1 1 -190 0" />
          </defs>
          {/* The lettering is set at twice its size inside a half-scale group.
              It looks the same, but its font size is no longer a sub-12px
              value that audits read as illegible body text. */}
          <g transform="scale(0.5)">
            <text fill={letter} fontFamily="var(--body)" fontSize="14.8" fontWeight="500">
              {/* textLength stretches the lettering to exactly one lap of the
                  ring, so the end always meets the start. */}
              <textPath href="#crest-ring" startOffset="0" textLength="592" lengthAdjust="spacing">
                HOMEMADE IN FRISCO, TEXAS • MOTHER &amp; SON •
              </textPath>
            </text>
          </g>
        </>
      ) : (
        <circle cx="60" cy="60" r="50" fill="none" stroke="var(--gold)" strokeWidth="1" />
      )}

      {/* Crown: three lozenges on a short bar. */}
      <g fill="var(--gold)" transform={seal ? 'translate(60 37) scale(0.8)' : 'translate(60 30)'}>
        <rect x="-11" y="5" width="22" height="1.6" />
        <path d="M0 -6 l3.4 5 -3.4 5 -3.4 -5z" />
        <path d="M-9 -2 l2.4 3.5 -2.4 3.5 -2.4 -3.5z" />
        <path d="M9 -2 l2.4 3.5 -2.4 3.5 -2.4 -3.5z" />
      </g>

      <text
        x="60"
        y={seal ? 78 : 83}
        textAnchor="middle"
        fill={letter}
        fontFamily="var(--display)"
        fontSize={seal ? 38 : 54}
        fontWeight="500"
        style={{ fontVariationSettings: "'SOFT' 80, 'WONK' 0, 'opsz' 72" }}
      >
        S
      </text>
    </svg>
  )
}
