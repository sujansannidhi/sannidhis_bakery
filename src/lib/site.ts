import raw from '@/content/site.json'

/**
 * Typed view of src/content/site.json.
 *
 * Every field that has not been supplied yet is `null` in the JSON, which
 * TypeScript would otherwise infer as the literal type `null` and narrow to
 * `never` at the first truthiness check. Declaring the shape here keeps the
 * components readable and makes "this fact may be missing" part of the type.
 */
export type Review = {
  quote: string
  name: string
  occasion?: string
}

export type ServingRow = {
  size: string
  servings: string
}

export type PriceSize = {
  id: string
  size: string
  serves: string
  /** Whole dollars. Always shown as "starting at". */
  from: number
  tiers: number
}

export type FaqItem = { q: string; a: string }

export type Occasion = { id: string; name: string; line: string; cover: string }

export type Site = {
  name: string
  tagline: string
  /** The one line that appears on every page. */
  promise: string
  hero: { headline: string; sub: string; poster: string }
  home: { featured: string[]; storyPhoto: string }
  whyUs: { title: string; body: string }[]
  occasions: Occasion[]
  prices: {
    basis: string
    maxTiers: number
    maxTiersNote: string
    sizes: PriceSize[]
    addOns: { name: string; price: string }[]
    /** Whole dollars added for buttercream instead of fresh cream. */
    buttercream: { single: number; twoTier: number }
    /** Whole dollars added for a premium filling. */
    premiumFilling: number
  }
  cream: { id: string; name: string; note: string; upcharge: string | null }[]
  flavors: string[]
  flavorsNote: string
  fillings: {
    included: string[]
    premium: string[]
    premiumPrice: string
    note: string
  }
  toppers: { id: string; name: string; note: string }[]
  paymentTerms: string
  ingredients: string
  faq: FaqItem[]
  kitchen: 'home' | 'commercial' | 'retail'
  kitchenNote: string
  ordering: string
  pricing: 'quotes' | 'from'
  priceLine: string
  fulfilment: {
    pickup: boolean
    delivery: boolean
    shipping: boolean
    note: string
  }
  leadTime: {
    cakes: string | null
    cookies: string | null
    cakePops: string | null
    strawberries: string | null
    summary: string | null
    minDays: number | null
  }
  contact: {
    phone: string | null
    email: string | null
    instagram: string
    instagramUrl: string
  }
  location: {
    city: string | null
    state: string
    serviceArea: string | null
    pickupArea: string | null
  }
  hours: string | null
  payment: string | null
  cottageDisclosure: string | null
  story: string | null
  certification: {
    name: string
    issuer: string
    number: string
    issued: string
    expires: string
    accreditation: string
  } | null
  dietary: string[]
  deposit: string | null
  domain: string | null
  owner: {
    name: string | null
    nameOnAboutPage: boolean | null
  }
  reviews: Review[]
  servingsGuide: ServingRow[]
  categories: { id: string; name: string; line: string; cover: string }[]
  orderSteps: { n: string; title: string; body: string }[]
}

export const site = raw as unknown as Site

/** True when we have enough of a location to state one publicly. */
export function serviceArea(): string | null {
  return (
    site.location.serviceArea ??
    (site.location.city ? `${site.location.city}, ${site.location.state}` : null)
  )
}

/** "$65". Prices are whole dollars and always read as "starting at". */
export function dollars(amount: number): string {
  return `$${amount}`
}

export function telHref(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, '')}`
}
