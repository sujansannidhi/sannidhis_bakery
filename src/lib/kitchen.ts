import type { ProductImage } from '@/lib/content'

/**
 * The owner's kitchen: a one-off photo, not a product, used on Home and About.
 * The file is 640px wide, so it is always shown small. A sharper photo straight
 * off the phone is on the list in CONTENT-TODO.md.
 */
export const KITCHEN_IMAGE: ProductImage = {
  variants: [
    { width: 480, avif: '/img/kitchen-480.avif', webp: '/img/kitchen-480.webp', jpg: '/img/kitchen-480.jpg' },
    { width: 640, avif: '/img/kitchen-640.avif', webp: '/img/kitchen-640.webp', jpg: '/img/kitchen-640.jpg' },
  ],
  width: 640,
  height: 426,
  aspectRatio: 1.502,
  lqip: 'data:image/webp;base64,UklGRkoAAABXRUJQVlA4ID4AAACQAwCdASoUAA0APu1mqk4ppaOiMAgBMB2JZwCsAB48wS+2ux2AAP5T8tPm81urI4F4IALEqC5RcOKdpkXkAA==',
}

export const KITCHEN_ALT = 'Our home kitchen in Frisco, where every order is baked.'
