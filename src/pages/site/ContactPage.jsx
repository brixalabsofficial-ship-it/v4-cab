import { useState } from 'react'
import { MessageCircle, Phone } from 'lucide-react'
import { api, fmtDateTime, telHref, waHref } from '../../api.js'
import { FieldError, Spinner, inputCls, labelCls } from '../../components/ui.jsx'
import { Reveal, usePageTitle, useSite, waText } from './shared.jsx'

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

  return (
    <section className="container-x pb-24 pt-14 md:pt-20">
      <Reveal>
        <p className="eyebrow">Contact</p>
        <h1 className="h1 mt-3">Talk to us.</h1>
        <p className="mt-3 text-neutral-600">{settings.serviceArea}. Open every day.</p>
      </Reveal>

      <div className="mt-12 grid items-start gap-14 lg:grid-cols-2 lg:gap-20">
        <Reveal>
          <div className="flex flex-col gap-3">
            <a href={telHref(settings.phone)} className="btn btn-dark min-h-14 justify-between px-6 text-base">
              <span className="flex items-center gap-3"><Phone className="h-5 w-5" /> Call us</span>
              <span className="num font-semibold">{settings.phone}</span>
            </a>
            <a href={waHref(settings.whatsapp, waText(settings))} target="_blank" rel="noreferrer"
              className="btn btn-whatsapp min-h-14 justify-between px-6 text-base">
              <span className="flex items-center gap-3"><MessageCircle className="h-5 w-5" /> WhatsApp</span>
              <span className="text-sm font-medium">Send your dates</span>
            </a>
          </div>
          {settings.email && (
            <p className="mt-6 text-sm text-neutral-600">
              Email: <a href={`mailto:${settings.email}`} className="text-link">{settings.email}</a>
            </p>
          )}
          <div className="mt-10 overflow-hidden bg-cream">
            <img
              src="/images/fleet-lineup.webp"
              alt="V4 Cab rental cars ready for delivery in Calicut"
              loading="lazy" decoding="async"
              className="aspect-[16/10] w-full object-cover"
            />
          </div>
        </Reveal>

        <Reveal delay={0.08}>
          <form onSubmit={submit} noValidate>
            <h2 className="text-xl font-semibold text-ink">Request a car</h2>
            <p className="mt-1.5 text-sm text-neutral-500">We open WhatsApp with your details ready.</p>
            <div className="mt-6 space-y-4">
              <div>
                <label htmlFor="ct-name" className={labelCls}>Your name</label>
                <input id="ct-name" className={inputCls} value={form.name} onChange={set('name')}
                  placeholder="Full name" autoComplete="name" />
                <FieldError>{errors.name}</FieldError>
              </div>
              <div>
                <label htmlFor="ct-phone" className={labelCls}>Phone / WhatsApp</label>
                <input id="ct-phone" className={inputCls} value={form.phone} onChange={set('phone')}
                  placeholder="+91 …" inputMode="tel" autoComplete="tel" />
                <FieldError>{errors.phone}</FieldError>
              </div>
              <div>
                <label htmlFor="ct-pickup" className={labelCls}>Deliver to</label>
                <input id="ct-pickup" className={inputCls} value={form.pickup} onChange={set('pickup')}
                  placeholder="Calicut Airport, home, hotel…" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="ct-when" className={labelCls}>From</label>
                  <input id="ct-when" type="datetime-local" className={inputCls} value={form.travelAt} onChange={set('travelAt')} />
                </div>
                <div>
                  <label htmlFor="ct-days" className={labelCls}>Days</label>
                  <input id="ct-days" type="number" min="1" max="60" className={inputCls}
                    value={form.passengers} onChange={set('passengers')} />
                </div>
              </div>
              <div>
                <label htmlFor="ct-note" className={labelCls}>Note <span className="font-normal text-neutral-400">(optional)</span></label>
                <textarea id="ct-note" rows="2" className={inputCls} value={form.note} onChange={set('note')}
                  placeholder="Which car, flight number…" />
              </div>
            </div>
            <button type="submit" disabled={sending} className="btn btn-whatsapp mt-6 w-full">
              {sending ? <Spinner label="Sending…" /> : <><MessageCircle className="h-4 w-4" /> Send on WhatsApp</>}
            </button>
          </form>
        </Reveal>
      </div>
    </section>
  )
}
