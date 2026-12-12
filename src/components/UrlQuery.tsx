'use client'

import { useEffect } from 'react'
import { useSearchParams } from 'next/navigation'

/**
 * Reports the page's query string to its parent, and renders nothing.
 *
 * Reading the query string forces a component to wait for the browser, which
 * on a prerendered page means it is missing from the HTML. Keeping that wait
 * inside this empty component lets the gallery and the request form be in the
 * HTML in their default state, so nothing below them jumps when the page
 * loads. Wrap it in <Suspense fallback={null}>.
 */
export function UrlQuery({ onChange }: { onChange: (query: string) => void }): null {
  const query = useSearchParams().toString()

  useEffect(() => {
    onChange(query)
  }, [query, onChange])

  return null
}
