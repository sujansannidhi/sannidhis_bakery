import type { ReactElement, ReactNode } from 'react'
import { SiteHeader } from '@/components/SiteHeader'
import { SiteFooter } from '@/components/SiteFooter'
import { StickyCta } from '@/components/StickyCta'
import { StructuredData } from '@/components/StructuredData'
import { site } from '@/lib/site'

/**
 * Everything a customer sees. The route group name is in parentheses, so it
 * groups these pages without appearing in any URL — /about is still /about.
 */
export default function SiteLayout({
  children,
}: {
  children: ReactNode
}): ReactElement {
  return (
    <>
      <StructuredData />
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <SiteHeader promise={site.promise} />
      <main id="main">{children}</main>
      <SiteFooter />
      <StickyCta />
    </>
  )
}
