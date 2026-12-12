import type { Metadata } from 'next'
import './globals.css'
import { site } from '@/lib/site'

/**
 * The root layout is deliberately bare.
 *
 * It holds only what every route needs: the document shell, the tokens and the
 * display font. The public header, footer and structured data live in the
 * (site) group instead, because the admin area must not inherit them — a
 * customer-facing "Start a custom order" button and a marketing footer have no
 * business framing an internal tool.
 */

// The domain lives in src/content/site.json. Canonical URLs, the sitemap and
// Open Graph tags are all built from it.
const base = site.domain ? `https://${site.domain}` : undefined

export const metadata: Metadata = {
  metadataBase: base ? new URL(base) : undefined,
  title: {
    default: "Sannidhi's Bakery — custom fresh cream cakes in Frisco, TX",
    template: "%s — Sannidhi's Bakery",
  },
  description:
    'Custom fresh cream cakes in Frisco, TX, made by hand in our home kitchen by a mother and son. Birthdays, baby showers, engagements and kids’ themes. Pickup only.',
  openGraph: {
    type: 'website',
    siteName: "Sannidhi's Bakery",
    locale: 'en_US',
    images: ['/img/photo-03-1200.jpg'],
  },
  robots: { index: true, follow: true },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <head>
        {/*
          Only the display face is preloaded. Both faces used to be, and on a
          throttled connection they competed with the hero photograph for the
          critical path — the body face is not what the largest element is set
          in, so it can arrive on its own schedule via font-display: swap.
        */}
        <link
          rel="preload"
          href="/fonts/fraunces-var.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
      </head>
      <body>{children}</body>
    </html>
  )
}
