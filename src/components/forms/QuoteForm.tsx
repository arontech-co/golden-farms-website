'use client'

import { CheckCircle2, Loader2 } from 'lucide-react'
import { useActionState, useEffect, useId, useRef, type ReactNode } from 'react'

import { submitEnquiry } from '@/actions/submit-enquiry'
import { buttonClass } from '@/components/ui/Button'
import { WhatsAppIcon } from '@/components/ui/Icons'
import { cn } from '@/lib/cn'
import { ENQUIRY_PRODUCTS, QUANTITY_UNITS } from '@/lib/enquiry-options'
import type { EnquiryInput, EnquiryState } from '@/lib/enquiry-schema'
import { DEFAULT_WHATSAPP_MESSAGE, productWhatsAppMessage, whatsappLink } from '@/lib/whatsapp'

type Props = {
  variant?: 'quote' | 'contact'
  defaultProduct?: string
  whatsapp?: string | null
  className?: string
}

const initial: EnquiryState = { status: 'idle' }

export function QuoteForm({ variant = 'quote', defaultProduct, whatsapp, className }: Props) {
  const [state, action, pending] = useActionState(submitEnquiry, initial)
  // When the visitor first saw the form — used server-side to reject instant bot submissions.
  const mountedAt = useRef(0)
  const errorRef = useRef<HTMLDivElement>(null)
  const successRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    mountedAt.current = Date.now()
    document.querySelectorAll<HTMLInputElement>('input[name="startedAt"]').forEach((el) => {
      if (!el.value) el.value = String(mountedAt.current)
    })
  }, [])
  const stamp = (el: HTMLInputElement | null) => {
    if (el && mountedAt.current) el.value = String(mountedAt.current)
  }

  useEffect(() => {
    if (state.status === 'error') errorRef.current?.focus()
    if (state.status === 'success') successRef.current?.focus()
  }, [state])

  const productLabel = ENQUIRY_PRODUCTS.find((p) => p.value === defaultProduct)?.label
  const wa = whatsappLink(whatsapp, productLabel ? productWhatsAppMessage(productLabel) : DEFAULT_WHATSAPP_MESSAGE)

  if (state.status === 'success') {
    return (
      <div
        ref={successRef}
        tabIndex={-1}
        role="status"
        className={cn('border border-line bg-white p-8 outline-none sm:p-12', className)}
      >
        <CheckCircle2 className="size-10 text-success" strokeWidth={1.5} aria-hidden />
        <h3 className="mt-5 text-[2rem] leading-tight">Thank you — your enquiry has been received.</h3>
        <p className="mt-4 max-w-xl leading-relaxed text-charcoal/80">
          Our team will review your requirement and get back to you. Please keep your reference handy:{' '}
          <strong className="font-semibold text-brown">{state.reference}</strong>.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          {wa && (
            <a href={wa} target="_blank" rel="noopener noreferrer" className={buttonClass('brown')}>
              <WhatsAppIcon className="size-5" /> Continue on WhatsApp
            </a>
          )}
          <button type="button" className={buttonClass('outline-dark')} onClick={() => window.location.reload()}>
            Send another enquiry
          </button>
        </div>
      </div>
    )
  }

  const values: Partial<Record<keyof EnquiryInput, string>> = state.status === 'error' ? (state.values ?? {}) : {}
  const errors = state.status === 'error' ? (state.fieldErrors ?? {}) : {}
  const v = (k: keyof EnquiryInput, fallback = '') => values[k] ?? fallback
  const isQuote = variant === 'quote'

  return (
    <form
      key={state.status === 'error' ? JSON.stringify(values) : 'idle'}
      action={action}
      className={cn('border border-line bg-white p-6 sm:p-10', className)}
      aria-describedby="form-required-note"
    >
      <input type="hidden" name="source" value={variant} />
      <input type="hidden" name="startedAt" ref={stamp} defaultValue="" />
      {/* Honeypot: hidden from people and assistive tech; bots tend to fill it. */}
      <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" defaultValue="" />
        </label>
      </div>

      <p id="form-required-note" className="text-sm text-charcoal/70">
        Fields marked <span className="font-bold text-error">*</span> are required.
      </p>

      {state.status === 'error' && (
        <div
          ref={errorRef}
          tabIndex={-1}
          role="alert"
          className="mt-6 border-l-4 border-error bg-error/5 px-4 py-3 text-sm font-medium text-error outline-none"
        >
          {state.message}
        </div>
      )}

      <Fieldset legend="Your details">
        <Field label="Full name" name="customerName" required autoComplete="name" defaultValue={v('customerName')} error={errors.customerName} />
        <Field label="Company / Farm name" name="company" autoComplete="organization" defaultValue={v('company')} error={errors.company} />
        <Field
          label="Phone number"
          name="phone"
          type="tel"
          required
          autoComplete="tel"
          inputMode="tel"
          placeholder="+91 98765 43210"
          pattern="\+?[0-9][0-9\s\-\(\)]{6,18}[0-9]"
          defaultValue={v('phone')}
          error={errors.phone}
          hint="Include country code if outside India."
        />
        <Field label="Email address" name="email" type="email" autoComplete="email" defaultValue={v('email')} error={errors.email} />
      </Fieldset>

      {isQuote && (
        <>
          <Fieldset legend="Location">
            <Field label="Country" name="country" required autoComplete="country-name" defaultValue={v('country', 'India')} error={errors.country} />
            <Field label="State" name="state" required autoComplete="address-level1" defaultValue={v('state')} error={errors.state} />
            <Field label="City" name="city" required autoComplete="address-level2" defaultValue={v('city')} error={errors.city} />
            <Field label="Delivery location" name="deliveryLocation" defaultValue={v('deliveryLocation')} error={errors.deliveryLocation} hint="Village, town or site address if different." />
          </Fieldset>

          <Fieldset legend="Requirement">
            <SelectField label="Product" name="product" required defaultValue={v('product', defaultProduct ?? '')} error={errors.product}>
              <option value="" disabled>
                Choose a product
              </option>
              {ENQUIRY_PRODUCTS.filter((p) => p.value !== 'general').map((p) => (
                <option key={p.value} value={p.value}>
                  {p.label}
                </option>
              ))}
            </SelectField>
            <div className="grid grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] gap-3">
              <Field label="Required quantity" name="quantity" type="number" required min="0" step="any" inputMode="decimal" defaultValue={v('quantity')} error={errors.quantity} />
              <SelectField label="Unit" name="unit" required defaultValue={v('unit', 'tonnes')} error={errors.unit}>
                {QUANTITY_UNITS.map((u) => (
                  <option key={u.value} value={u.value}>
                    {u.label}
                  </option>
                ))}
              </SelectField>
            </div>
            <Field label="Preferred packaging" name="preferredPackaging" defaultValue={v('preferredPackaging')} error={errors.preferredPackaging} hint="e.g. loose, bales, bags — or leave blank to discuss." />
          </Fieldset>
        </>
      )}

      <div className="mt-8">
        <TextArea
          label={isQuote ? 'Additional requirements' : 'How can we help?'}
          name="message"
          required={!isQuote}
          defaultValue={v('message')}
          error={errors.message}
          hint={isQuote ? 'Delivery timing, frequency, specifications or anything else we should know.' : undefined}
        />
      </div>

      <div className="mt-10 flex flex-col gap-4 border-t border-line pt-8 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-sm text-xs leading-relaxed text-charcoal/75">
          We use these details only to respond to your enquiry. See our{' '}
          <a href="/privacy-policy" className="underline underline-offset-2 hover:text-brown">
            Privacy Policy
          </a>
          .
        </p>
        <button type="submit" disabled={pending} className={buttonClass('gold', 'min-w-56')} aria-busy={pending}>
          {pending ? (
            <>
              <Loader2 className="size-4 animate-spin" aria-hidden /> Sending…
            </>
          ) : isQuote ? (
            'Request a Quote'
          ) : (
            'Send Message'
          )}
        </button>
      </div>
    </form>
  )
}

/* ---------- field primitives ---------- */

const inputBase =
  'block w-full min-h-12 rounded-[2px] border bg-ivory/40 px-4 py-3 text-base text-charcoal placeholder:text-charcoal/40 transition-[border-color,box-shadow] duration-150 focus:border-brown focus:bg-white focus:outline-none focus:ring-2 focus:ring-gold/50 user-invalid:border-error'

function Fieldset({ legend, children }: { legend: string; children: ReactNode }) {
  return (
    <fieldset className="mt-10 first-of-type:mt-8">
      <legend className="mb-5 w-full border-b border-line pb-3 font-display text-[1.45rem] font-semibold text-brown">{legend}</legend>
      <div className="grid gap-5 sm:grid-cols-2">{children}</div>
    </fieldset>
  )
}

type FieldProps = React.InputHTMLAttributes<HTMLInputElement> & {
  label: string
  name: string
  error?: string
  hint?: string
}

function Label({ htmlFor, label, required }: { htmlFor: string; label: string; required?: boolean }) {
  return (
    <label htmlFor={htmlFor} className="mb-2 block text-sm font-semibold text-charcoal">
      {label}
      {required && (
        <>
          <span aria-hidden className="ml-0.5 text-error">
            *
          </span>
          <span className="sr-only"> (required)</span>
        </>
      )}
    </label>
  )
}

function Help({ id, error, hint }: { id: string; error?: string; hint?: string }) {
  if (error)
    return (
      <p id={id} className="mt-1.5 text-sm font-medium text-error">
        {error}
      </p>
    )
  if (hint)
    return (
      <p id={id} className="mt-1.5 text-xs text-charcoal/75">
        {hint}
      </p>
    )
  return null
}

function Field({ label, name, error, hint, required, className, ...rest }: FieldProps) {
  const id = useId()
  const helpId = `${id}-help`
  return (
    <div className={className}>
      <Label htmlFor={id} label={label} required={required} />
      <input
        id={id}
        name={name}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={error || hint ? helpId : undefined}
        className={cn(inputBase, error ? 'border-error' : 'border-line')}
        {...rest}
      />
      <Help id={helpId} error={error} hint={hint} />
    </div>
  )
}

function SelectField({
  label,
  name,
  error,
  required,
  defaultValue,
  children,
}: {
  label: string
  name: string
  error?: string
  required?: boolean
  defaultValue?: string
  children: ReactNode
}) {
  const id = useId()
  const helpId = `${id}-help`
  return (
    <div>
      <Label htmlFor={id} label={label} required={required} />
      <select
        id={id}
        name={name}
        required={required}
        defaultValue={defaultValue}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? helpId : undefined}
        className={cn(inputBase, 'appearance-none bg-[length:1rem] bg-[right_1rem_center] bg-no-repeat pr-10', error ? 'border-error' : 'border-line')}
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%2358300F' stroke-width='2'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")",
        }}
      >
        {children}
      </select>
      <Help id={helpId} error={error} />
    </div>
  )
}

function TextArea({
  label,
  name,
  error,
  hint,
  required,
  defaultValue,
}: {
  label: string
  name: string
  error?: string
  hint?: string
  required?: boolean
  defaultValue?: string
}) {
  const id = useId()
  const helpId = `${id}-help`
  return (
    <div>
      <Label htmlFor={id} label={label} required={required} />
      <textarea
        id={id}
        name={name}
        rows={5}
        required={required}
        maxLength={3000}
        defaultValue={defaultValue}
        aria-invalid={error ? true : undefined}
        aria-describedby={error || hint ? helpId : undefined}
        className={cn(inputBase, 'resize-y', error ? 'border-error' : 'border-line')}
      />
      <Help id={helpId} error={error} hint={hint} />
    </div>
  )
}
