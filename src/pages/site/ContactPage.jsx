import { useState } from 'react'
import { Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react'
import { api, fmtDateTime, telHref, waHref } from '../../api.js'
import { FieldError, Spinner, inputCls, labelCls } from '../../components/ui.jsx'
import { AREAS, Eyebrow, Reveal, useSite, waText, usePageTitle } from './shared.jsx'

export default function ContactPage() {
  usePageTitle('Contact')
  const { settings } = useSite()
  const [form, setForm] = useState({ name: '', phone: '', pickup: '', travelAt: '', passengers: 1, note: '' })
  const [errors, setErrors] = useState({})
  const [sending, setSending] = useState(false)
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))

  async function submit(e) {
    e.preventDefault()
    const errs = {}
    if (form.name.trim().length < 2) errs.name = 'Please enter your name'
    if (!/^[+]?[\d\s()-]{10,16}$/.test(form.phone.trim())) errs.phone = 'Enter a valid phone number'
    setErrors(errs)
    if (Object.keys(errs).length) return
    setSending(true)
    const days = Math.max(1, Math.min(60, Number(form.passengers) || 1))
    const lines = [
      `Hi ${settings.businessName}, I need a rental car for ${days} day${days === 1 ? '' : 's'}.`,
      `Name: ${form.name.trim()}`,
      form.pickup && `Deliver to: ${form.pickup}`,
      form.travelAt && `Need it from: ${fmtDateTime(form.travelAt)}`,
      form.note && `Note: ${form.note}`,
    ].filter(Boolean).join('\n')
    const waWindow = window.open('', '_blank')
    try {
      await api.post('/api/inquiries', { ...form, vehicleId: '', vehicleName: '', passengers: days, drop: '' })
      if (waWindow) waWindow.location.href = waHref(settings.whatsapp, lines)
      else window.location.assign(waHref(settings.whatsapp, lines))
      const { default: Swal } = await import('sweetalert2')
      await Swal.fire({
        icon: 'success', title: 'Request sent',
        text: 'We have your request. WhatsApp is open with your details — just press send there too.',
        confirmButtonText: 'Done', confirmButtonColor: '#141311',
      })
      setForm({ name: '', phone: '', pickup: '', travelAt: '', passengers: 1, note: '' })
    } catch (err) {
      if (waWindow) waWindow.close()
      const { default: Swal } = await import('sweetalert2')
      Swal.fire({
        icon: 'error', title: 'Could not send',
        text: `${err.message} You can still call or WhatsApp us directly.`,
        confirmButtonColor: '#141311',
      })
    } finally { setSending(false) }
  }

  const cards = [
    {
      icon: Phone, label: 'Call us', value: settings.phone, note: 'Fastest way to confirm a car',
      href: telHref(settings.phone), external: false,
    },
    {
      icon: MessageCircle, label: 'WhatsApp', value: 'Chat with us',
      note: 'Send your dates and flight number',
      href: waHref(settings.whatsapp, waText(settings)), external: true,
    },
    ...(settings.email ? [{
      icon: Mail, label: 'Email', value: settings.email, note: 'For longer rentals and questions',
      href: `mailto:${settings.email}`, external: false,
    }] : []),
  ]

  return (
    <>
      <section className="border-b border-neutral-200 bg-white">
        <div className="container-x py-8 lg:py-10">
          <Reveal>
            <Eyebrow>Contact</Eyebrow>
            <h1 className="h1 mt-2">Talk to us directly</h1>
            <p className="lead mt-2 max-w-2xl">
              No sign-up and no app. Call or WhatsApp, tell us where you need the car,
              and we will bring it to you. We usually reply within a few minutes during the day.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="container-x py-10 lg:py-12">
        <div className="grid items-start gap-8 lg:grid-cols-2">
          <div>
            <div className="grid gap-4 sm:grid-cols-2">
              {cards.map((c, i) => (
                <Reveal key={c.label} delay={i * 0.05}>
                  <a href={c.href} {...(c.external ? { target: '_blank', rel: 'noreferrer' } : {})}
                    className="block h-full border border-neutral-200 bg-white p-5 hover:border-neutral-400">
                    <c.icon className="h-5 w-5 text-[#9a7a3f]" strokeWidth={1.7} />
                    <p className="meta-label mt-3">{c.label}</p>
                    <p className="num mt-1 break-words text-lg font-bold leading-snug text-ink">{c.value}</p>
                    <p className="meta mt-1">{c.note}</p>
                  </a>
                </Reveal>
              ))}
              <Reveal delay={0.1}>
                <div className="h-full border border-neutral-200 bg-white p-5">
                  <Clock className="h-5 w-5 text-[#9a7a3f]" strokeWidth={1.7} />
                  <p className="meta-label mt-3">Hours</p>
                  <p className="mt-1 text-lg font-bold leading-snug text-ink">Open every day</p>
                  <p className="meta mt-1">Airport delivery and collection round the clock with prior booking.</p>
                </div>
              </Reveal>
            </div>

            <Reveal delay={0.12} className="mt-4 border border-neutral-200 bg-white p-5">
              <div className="flex gap-3">
                <MapPin className="mt-0.5 h-5 w-5 flex-none text-[#9a7a3f]" strokeWidth={1.7} />
                <div>
                  <h2 className="h3">Where we deliver</h2>
                  <p className="body-text mt-1">
                    {settings.serviceArea}
                    {settings.address && <><br />{settings.address}</>}
                  </p>
                  <ul className="mt-3 grid gap-y-2 sm:grid-cols-2">
                    {AREAS.map((a) => (
                      <li key={a} className="flex items-start gap-2 text-sm text-neutral-700">
                        <span className="mt-[7px] h-1 w-1 flex-none bg-[#c6a15b]" /> {a}
                      </li>
                    ))}
                  </ul>
                  <p className="meta mt-3">
                    Need delivery outside these areas? Ask on the call — for longer rentals we can usually work it out.
                  </p>
                </div>
              </div>
            </Reveal>

            <Reveal delay={0.16}>
              <img src="/images/airport-delivery.webp" width="1280" height="720"
                alt="Rental car delivered at Calicut International Airport" loading="lazy" decoding="async"
                className="mt-4 aspect-[16/8] w-full border border-neutral-200 object-cover" />
            </Reveal>
          </div>

          <Reveal delay={0.08}>
            <form onSubmit={submit} noValidate className="border border-neutral-200 bg-white p-5 sm:p-6">
              <h2 className="h2">Request a car</h2>
              <p className="body-text mt-1.5">
                Tell us what you need. Submitting opens WhatsApp with your details ready to
                send, and saves your request with us. No payment now.
              </p>
              <div className="mt-6 space-y-4">
                <div>
                  <label htmlFor="ct-name" className={labelCls}>Your name</label>
                  <input id="ct-name" className={inputCls} value={form.name} onChange={set('name')}
                    placeholder="Full name" autoComplete="name" />
                  <FieldError>{errors.name}</FieldError>
                </div>
                <div>
                  <label htmlFor="ct-phone" className={labelCls}>Phone / WhatsApp number</label>
                  <input id="ct-phone" className={inputCls} value={form.phone} onChange={set('phone')}
                    placeholder="+91 …" inputMode="tel" autoComplete="tel" />
                  <p className="meta mt-1">We call or message this number to confirm availability.</p>
                  <FieldError>{errors.phone}</FieldError>
                </div>
                <div>
                  <label htmlFor="ct-pickup" className={labelCls}>Deliver the car to</label>
                  <input id="ct-pickup" className={inputCls} value={form.pickup} onChange={set('pickup')}
                    placeholder="Calicut Airport, home, hotel…" />
                  <p className="meta mt-1">Airport arrivals, home, hotel or office — anywhere in Calicut.</p>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="ct-when" className={labelCls}>Need it from</label>
                    <input id="ct-when" type="datetime-local" className={inputCls} value={form.travelAt} onChange={set('travelAt')} />
                  </div>
                  <div>
                    <label htmlFor="ct-days" className={labelCls}>Number of days</label>
                    <input id="ct-days" type="number" min="1" max="60" className={inputCls}
                      value={form.passengers} onChange={set('passengers')} />
                  </div>
                </div>
                <div>
                  <label htmlFor="ct-note" className={labelCls}>Anything else? <span className="font-normal text-neutral-400">(optional)</span></label>
                  <textarea id="ct-note" rows="3" className={inputCls} value={form.note} onChange={set('note')}
                    placeholder="Which car you prefer, flight number, questions…" />
                  <p className="meta mt-1">Flight number helps us time airport delivery exactly.</p>
                </div>
              </div>
              <button type="submit" disabled={sending} className="btn btn-whatsapp mt-6 w-full">
                {sending ? <Spinner label="Sending…" /> : <><MessageCircle className="h-4 w-4" /> Send request on WhatsApp</>}
              </button>
              <a href={telHref(settings.phone)} className="btn btn-outline mt-2.5 w-full">
                <Phone className="h-4 w-4" /> Or call {settings.phone}
              </a>
              <p className="meta mt-3 text-center">
                We usually reply within a few minutes during the day. Final price is
                confirmed on the call before delivery.
              </p>
            </form>
          </Reveal>
        </div>
      </section>
    </>
  )
}
