'use client'

import { Suspense, useCallback, useRef, useState, type FormEvent, type ReactElement, type ReactNode } from 'react'
import { UrlQuery } from '@/components/UrlQuery'
import { submitOrder } from '@/lib/submit-order'
import { site, dollars } from '@/lib/site'
import type { Category, Product } from '@/lib/content'
import {
  DEFAULT_DESIGN,
  isDesigned,
  summarise,
  type CakeDesign,
} from '@/lib/cake-design'
import { downscale } from '@/lib/downscale'
import { CakeDesigner } from './CakeDesigner'
import { svgElementToPngDataUrl } from './rasterize'
import styles from './order.module.css'

type Errors = Record<string, string>

const OCCASIONS = [
  'Birthday',
  'Baby shower',
  '1st birthday',
  'Engagement',
  'Wedding',
  'Anniversary',
  'Graduation',
  'Religious or cultural celebration',
  'Something else',
]

const OTHER = 'Other'
const NOT_SURE = 'Not sure yet'

function todayISO(): string {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate()
  ).padStart(2, '0')}`
}

function daysUntil(dateStr: string): number {
  const target = new Date(`${dateStr}T00:00:00`)
  const now = new Date()
  now.setHours(0, 0, 0, 0)
  return Math.round((target.getTime() - now.getTime()) / 86_400_000)
}

/**
 * The request form.
 *
 * Field names are the keys the server validates and the labels the owner reads
 * in the notification email, so they are plain words ("Event date", "Cream")
 * rather than code names. The cake questions (size, flavor, filling, cream,
 * topper) only appear when the request is for a cake.
 */
export function OrderForm({
  products,
  categories,
}: {
  products: Product[]
  categories: Category[]
}): ReactElement {
  // ?product=… arrives from a gallery photo. It is read after the page loads,
  // so the form itself is in the HTML from the start.
  const [requestedId, setRequestedId] = useState<string | null>(null)
  const requestedProduct = products.find((p) => p.id === requestedId)

  const cakeCategory = categories.find((c) => c.id === 'cakes')?.name ?? 'Cakes'
  const startCategory =
    categories.find((c) => c.id === requestedProduct?.category)?.name ?? cakeCategory

  const [errors, setErrors] = useState<Errors>({})
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)
  const [failure, setFailure] = useState<string | null>(null)
  const [eventDate, setEventDate] = useState('')

  const [category, setCategory] = useState(startCategory)
  const [size, setSize] = useState('')
  const [flavor, setFlavor] = useState('')
  const [filling, setFilling] = useState('')
  const [cream, setCream] = useState(site.cream[0]?.name ?? 'Fresh cream')
  const [topper, setTopper] = useState('')

  const [design, setDesign] = useState<CakeDesign>(DEFAULT_DESIGN)
  const exportRef = useRef<HTMLDivElement | null>(null)

  const isCake = category === cakeCategory

  const onQuery = useCallback(
    (query: string): void => {
      const id = new URLSearchParams(query).get('product')
      const product = products.find((p) => p.id === id)
      if (!product) return
      setRequestedId(product.id)
      const name = categories.find((c) => c.id === product.category)?.name
      if (name) setCategory(name)
    },
    [products, categories]
  )

  const [inspirationUrl, setInspirationUrl] = useState<string | null>(null)
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)

  const minDays = site.leadTime.minDays
  const tooSoon =
    minDays !== null && eventDate !== '' && daysUntil(eventDate) >= 0 && daysUntil(eventDate) < minDays

  // The running "starting at" line under the cake questions. A guide, not a
  // quote: the final price is always confirmed by the bakers.
  const chosenSize = site.prices.sizes.find((s) => s.size === size)
  const buttercream = cream === site.cream[1]?.name
  const extra =
    chosenSize && buttercream
      ? chosenSize.tiers > 1
        ? site.prices.buttercream.twoTier
        : site.prices.buttercream.single
      : 0

  async function uploadFile(file: File, kind: 'photo' | 'design'): Promise<string | null> {
    const shrunk = await downscale(file)
    const body = new FormData()
    body.append('file', shrunk, kind === 'design' ? 'cake-design.png' : 'photo.jpg')
    body.append('kind', kind)
    const response = await fetch('/api/enquiry-upload', { method: 'POST', body })
    const result = await response.json().catch(() => null)
    if (!response.ok || !result?.ok) throw new Error(result?.message ?? 'Upload failed.')
    return result.url as string
  }

  async function onInspirationChange(file: File): Promise<void> {
    setUploading(true)
    setUploadError(null)
    try {
      setInspirationUrl(await uploadFile(file, 'photo'))
    } catch (e) {
      setUploadError(e instanceof Error ? e.message : 'That did not upload.')
    } finally {
      setUploading(false)
    }
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>): Promise<void> {
    e.preventDefault()
    setFailure(null)

    const form = e.currentTarget
    const data = new FormData(form)
    const value = (k: string): string => String(data.get(k) ?? '').trim()

    // Honeypot. A real person never fills this; bots fill everything.
    if (value('_gotcha')) {
      setSent(true)
      return
    }

    const found: Errors = {}
    if (!value('Event date')) {
      found['Event date'] = 'When is it for?'
    } else if (daysUntil(value('Event date')) < 0) {
      found['Event date'] = 'That date has already passed.'
    }
    if (!value('What you would like')) {
      found['What you would like'] = 'Tell us a little about the design you have in mind.'
    }
    if (!value('Name')) found.Name = 'Please tell us your name.'
    if (!value('Email')) {
      found.Email = 'We need an email address to reply to.'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value('Email'))) {
      found.Email = 'That email address does not look right.'
    }

    setErrors(found)
    if (Object.keys(found).length > 0) {
      form.querySelector<HTMLElement>(`[data-field="${Object.keys(found)[0]}"]`)?.focus()
      return
    }

    setSending(true)

    const payload: Record<string, string> = {
      Name: value('Name'),
      Email: value('Email'),
      Phone: value('Phone'),
      'Event date': value('Event date'),
      Occasion: value('Occasion'),
      Servings: value('Servings'),
      Category: category,
      'What you would like': value('What you would like'),
      Dietary: value('Dietary'),
    }

    if (isCake) {
      const other = (choice: string, detail: string): string =>
        choice === OTHER ? `Other: ${detail || 'not said'}` : choice
      payload.Size = size
      payload.Flavor = other(flavor, value('Flavor detail'))
      payload.Filling = other(filling, value('Filling detail'))
      payload.Cream = cream
      payload.Topper = topper
    }

    if (requestedProduct) payload['Started from'] = requestedProduct.name

    // If they sketched a cake, rasterise it and attach the summary + spec.
    if (isCake && isDesigned(design)) {
      payload['Cake design'] = summarise(design)
      payload.cakeDesign = JSON.stringify(design)
      try {
        const svg = exportRef.current?.querySelector('svg')
        if (svg) {
          const png = await svgElementToPngDataUrl(svg as SVGSVGElement)
          const blob = await (await fetch(png)).blob()
          const url = await uploadFile(new File([blob], 'design.png', { type: 'image/png' }), 'design')
          if (url) payload.cakeDesignImageUrl = url
        }
      } catch {
        // A failed picture must not lose the request: the written summary
        // still rides along, and the owner still gets everything else.
      }
    }

    if (inspirationUrl) payload.inspirationPhotoUrl = inspirationUrl

    const result = await submitOrder(payload)
    setSending(false)

    if (result.ok) {
      setSent(true)
      return
    }

    // The server validates independently of the checks above. If it rejected a
    // specific field, show it against that field rather than as a vague banner.
    if (result.errors && Object.keys(result.errors).length > 0) {
      setErrors(result.errors)
      form
        .querySelector<HTMLElement>(`[data-field="${Object.keys(result.errors)[0]}"]`)
        ?.focus()
    }
    setFailure(result.message)
  }

  if (sent) {
    return (
      <div className={styles.success} role="status" tabIndex={-1}>
        <span className="ornament" aria-hidden="true">
          <span />
        </span>
        <h2 className={styles.successTitle}>Thank you. Your request is with us.</h2>
        <p>
          We read every request ourselves, so a person will reply, usually
          within a couple of days, with a design and a price.
        </p>
        <p>
          Nothing is booked until you say yes. {site.paymentTerms}
        </p>
        <p className={styles.successNote}>
          Is your event soon? Message us on{' '}
          <a href={site.contact.instagramUrl} target="_blank" rel="noopener noreferrer">
            Instagram
          </a>{' '}
          too, so we see it right away.
        </p>
      </div>
    )
  }

  return (
    <form className={styles.form} onSubmit={onSubmit} noValidate>
      <Suspense fallback={null}>
        <UrlQuery onChange={onQuery} />
      </Suspense>
      {requestedProduct && (
        <p className={styles.startedFrom}>
          Starting from <strong>{requestedProduct.name}</strong>. Tell us what
          you would keep and what you would change.
        </p>
      )}

      {/* Honeypot: off screen, never announced, never focusable. */}
      <div className={styles.honeypot} aria-hidden="true">
        <label htmlFor="_gotcha">Leave this empty</label>
        <input type="text" id="_gotcha" name="_gotcha" tabIndex={-1} autoComplete="off" />
      </div>

      {/* ── 1. The event ─────────────────────────────────────────────────── */}
      <fieldset className={styles.fieldset}>
        <legend className={styles.legend}>
          <span className={styles.legendStep}>1</span> Your event
        </legend>

        <Field
          id="Event date"
          label="Event date"
          error={errors['Event date']}
          required
          hint={`Please give us ${site.leadTime.cakes}.`}
        >
          <input
            type="date"
            id="Event date"
            name="Event date"
            data-field="Event date"
            min={todayISO()}
            required
            value={eventDate}
            onChange={(e) => setEventDate(e.target.value)}
            aria-invalid={Boolean(errors['Event date'])}
            aria-describedby={
              [
                errors['Event date'] ? 'Event date-error' : null,
                tooSoon ? 'lead-time-warning' : null,
              ]
                .filter(Boolean)
                .join(' ') || undefined
            }
          />
        </Field>

        {tooSoon && (
          <p className={styles.warning} id="lead-time-warning" role="status">
            <strong>
              That is {daysUntil(eventDate) === 0 ? 'today' : `${daysUntil(eventDate)} day${daysUntil(eventDate) === 1 ? '' : 's'} away`}.
            </strong>{' '}
            We usually need at least {minDays} days. Send it anyway and we will
            tell you honestly whether we can fit it in.
          </p>
        )}

        <Field id="Occasion" label="Occasion">
          <select id="Occasion" name="Occasion" data-field="Occasion" defaultValue="">
            <option value="">Choose one</option>
            {OCCASIONS.map((o) => (
              <option key={o} value={o}>
                {o}
              </option>
            ))}
          </select>
        </Field>

        <Field id="Category" label="What would you like?" required>
          <select
            id="Category"
            name="Category"
            data-field="Category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {categories.map((c) => (
              <option key={c.id} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>
        </Field>
      </fieldset>

      {/* ── 2. The cake ──────────────────────────────────────────────────── */}
      {isCake ? (
        <fieldset className={styles.fieldset}>
          <legend className={styles.legend}>
            <span className={styles.legendStep}>2</span> Your cake
          </legend>

          <Choice
            name="Size"
            label="Size"
            hint={site.prices.maxTiersNote}
            value={size}
            onChange={setSize}
            options={[
              ...site.prices.sizes.map((s) => ({
                value: s.size,
                title: s.size,
                note: `Serves ${s.serves} · from ${dollars(s.from)}`,
              })),
              { value: NOT_SURE, title: 'Not sure', note: 'Tell us how many people. We will suggest a size.' },
            ]}
          />

          <Field id="Servings" label="How many people?" hint="A rough number is fine.">
            <input
              type="text"
              id="Servings"
              name="Servings"
              data-field="Servings"
              inputMode="numeric"
              autoComplete="off"
            />
          </Field>

          <Choice
            name="Flavor"
            label="Flavor"
            value={flavor}
            onChange={setFlavor}
            options={[
              ...site.flavors.map((f) => ({ value: f, title: f })),
              { value: OTHER, title: 'Other', note: 'Tell us' },
            ]}
          />
          {flavor === OTHER && (
            <Field id="Flavor detail" label="Which flavor would you like?">
              <input type="text" id="Flavor detail" name="Flavor detail" autoComplete="off" />
            </Field>
          )}

          <Choice
            name="Filling"
            label="Filling"
            hint={site.fillings.note}
            value={filling}
            onChange={setFilling}
            options={[
              { value: 'None', title: 'None' },
              { value: 'Pineapple', title: 'Pineapple', note: 'Included' },
              { value: OTHER, title: 'Other', note: 'Tell us' },
            ]}
          />
          {filling === OTHER && (
            <Field
              id="Filling detail"
              label="Which filling would you like?"
              hint={`${site.fillings.premium.join(', ')} and other premium fillings are ${site.fillings.premiumPrice}.`}
            >
              <input type="text" id="Filling detail" name="Filling detail" autoComplete="off" />
            </Field>
          )}

          <Choice
            name="Cream"
            label="Cream"
            value={cream}
            onChange={setCream}
            options={site.cream.map((c) => ({
              value: c.name,
              title: c.name,
              note: c.upcharge ?? 'Included',
            }))}
          />

          <Choice
            name="Topper"
            label="Topper"
            value={topper}
            onChange={setTopper}
            options={[
              ...site.toppers.map((t) => ({
                value: t.name,
                title: t.name,
                note: t.id === 'own' ? 'Free' : 'Price varies',
              })),
              { value: 'No topper', title: 'No topper' },
            ]}
          />

          {chosenSize && (
            <p className={styles.estimate} role="status">
              <span className="fromPrice">
                starting at <strong>{dollars(chosenSize.from + extra)}</strong>
              </span>
              <span>
                {chosenSize.size} cake in {cream.toLowerCase()}. We quote
                the final price for your design.
              </span>
            </p>
          )}
        </fieldset>
      ) : (
        <fieldset className={styles.fieldset}>
          <legend className={styles.legend}>
            <span className={styles.legendStep}>2</span> How many
          </legend>
          <Field id="Servings" label="How many would you like?" hint="A dozen, two dozen, a rough number of guests.">
            <input type="text" id="Servings" name="Servings" data-field="Servings" autoComplete="off" />
          </Field>
        </fieldset>
      )}

      {/* ── 3. The design ────────────────────────────────────────────────── */}
      <fieldset className={styles.fieldset}>
        <legend className={styles.legend}>
          <span className={styles.legendStep}>3</span> The design
        </legend>

        <Field
          id="What you would like"
          label="Design notes"
          error={errors['What you would like']}
          required
          hint="The theme, colors, a name or message for the cake. Anything you know so far."
        >
          <textarea
            id="What you would like"
            name="What you would like"
            data-field="What you would like"
            rows={5}
            required
            aria-invalid={Boolean(errors['What you would like'])}
            aria-describedby={
              errors['What you would like'] ? 'What you would like-error' : undefined
            }
          />
        </Field>

        <div className={styles.upload}>
          <span className={styles.uploadLabel}>Inspiration photo</span>
          <span className={styles.uploadHint}>
            Seen a cake you love? Add a picture and we will design from it.
          </span>
          <input
            type="file"
            id="inspiration"
            accept="image/jpeg,image/png,image/webp"
            className="visually-hidden"
            disabled={uploading}
            onChange={(e) => {
              const file = e.target.files?.[0]
              if (file) void onInspirationChange(file)
            }}
          />
          <label htmlFor="inspiration" className={styles.uploadButton}>
            {uploading
              ? 'Uploading…'
              : inspirationUrl
                ? 'Photo added. Choose another'
                : 'Choose a photo'}
          </label>
          <span aria-live="polite" className={styles.uploadStatus}>
            {uploadError ? (
              <span className={styles.uploadError}>{uploadError}</span>
            ) : inspirationUrl ? (
              <span>Your photo is attached.</span>
            ) : null}
          </span>
        </div>

        {isCake && (
          <details className={styles.designer}>
            <summary className={styles.designerSummary}>
              Sketch your cake <span>Optional</span>
            </summary>
            <p className={styles.designerIntro}>
              Pick colors and decorations to show us roughly what you mean. It
              is only a sketch. We send it with your request.
            </p>
            <CakeDesigner design={design} onChange={setDesign} exportRef={exportRef} />
          </details>
        )}

        <Field
          id="Dietary"
          label="Allergies"
          hint="We bake in a home kitchen with wheat, eggs, milk and nuts, so we cannot make an allergen-free cake. Tell us about any allergy."
        >
          <input type="text" id="Dietary" name="Dietary" data-field="Dietary" autoComplete="off" />
        </Field>
      </fieldset>

      {/* ── 4. You ───────────────────────────────────────────────────────── */}
      <fieldset className={styles.fieldset}>
        <legend className={styles.legend}>
          <span className={styles.legendStep}>4</span> You
        </legend>

        <Field id="Name" label="Name" error={errors.Name} required>
          <input
            type="text"
            id="Name"
            name="Name"
            data-field="Name"
            autoComplete="name"
            required
            aria-invalid={Boolean(errors.Name)}
            aria-describedby={errors.Name ? 'Name-error' : undefined}
          />
        </Field>

        <Field id="Phone" label="Phone" hint="So we can text you if we have a quick question.">
          <input type="tel" id="Phone" name="Phone" data-field="Phone" autoComplete="tel" />
        </Field>

        <Field id="Email" label="Email" error={errors.Email} required>
          <input
            type="email"
            id="Email"
            name="Email"
            data-field="Email"
            autoComplete="email"
            spellCheck={false}
            required
            aria-invalid={Boolean(errors.Email)}
            aria-describedby={errors.Email ? 'Email-error' : undefined}
          />
        </Field>
      </fieldset>

      <div className={styles.terms}>
        <p>
          <strong>{site.fulfilment.note}</strong>
        </p>
        <p>
          <strong>{site.paymentTerms}</strong>
        </p>
      </div>

      {failure && (
        <p className={styles.failure} role="alert">
          {failure}
        </p>
      )}

      <button type="submit" className={`btn btn--large ${styles.submit}`} disabled={sending}>
        {sending ? 'Sending…' : 'Send my request'}
      </button>

      <p className={styles.smallprint}>
        Sending this does not book anything. We reply with a design and a price
        first.
      </p>
    </form>
  )
}

/**
 * A labelled control. The label's `for` is the control's real id, never
 * inferred from the label text.
 */
function Field({
  id,
  label,
  children,
  error,
  hint,
  required,
}: {
  id: string
  label: string
  children: ReactNode
  error?: string
  hint?: string
  required?: boolean
}): ReactElement {
  return (
    <div className={styles.field}>
      <label className={styles.label} htmlFor={id}>
        {label}
        {!required && <span className={styles.optional}> (optional)</span>}
      </label>
      {hint && <span className={styles.hint}>{hint}</span>}
      {children}
      {error && (
        <span className={styles.error} id={`${id}-error`} role="alert">
          {error}
        </span>
      )}
    </div>
  )
}

/**
 * One choice from a short list, as large tappable cards. Real radio inputs
 * underneath, so arrow keys move between them and a screen reader announces
 * "Size, radio group, 1 of 5".
 */
function Choice({
  name,
  label,
  hint,
  value,
  onChange,
  options,
}: {
  name: string
  label: string
  hint?: string
  value: string
  onChange: (value: string) => void
  options: { value: string; title: string; note?: string }[]
}): ReactElement {
  return (
    <fieldset className={styles.choice}>
      <legend className={styles.label}>{label}</legend>
      {hint && <span className={styles.hint}>{hint}</span>}
      <div className={styles.choiceGrid}>
        {options.map((option) => (
          <label key={option.value} className={styles.choiceCard}>
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
            />
            <span className={styles.choiceTitle}>{option.title}</span>
            {option.note && <span className={styles.choiceNote}>{option.note}</span>}
          </label>
        ))}
      </div>
    </fieldset>
  )
}
