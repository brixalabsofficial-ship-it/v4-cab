import { useEffect, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { ArrowLeft, MessageCircle, Phone } from 'lucide-react'
import { api, fmtDateTime, inr, telHref, waHref } from '../../api.js'
import { ErrorRetry, FieldError, Spinner, inputCls, labelCls } from '../../components/ui.jsx'
import { CarCard, Reveal, StatusDot, specLine, usePageTitle, useSite } from './shared.jsx'

export default function CarDetailPage() {
  const { id } = useParams()
  const { hash } = useLocation()
  const { settings, vehicles, error, reload } = useSite()
  const v = vehicles?.find((car) => String(car.id) === String(id))
  usePageTitle(v ? `${v.name} for rent` : 'Rental car')
  const [form, setForm] = useState({ name: '', phone: '', pickup: '', drop: '', travelAt: '', passengers: 1, note: '' })
  const [errors, setErrors] = useState({})
  const [sending, setSending] = useState(false)
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))

  useEffect(() => {
    if (hash === '#book' && v) {
      document.getElementById('book')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }, [hash, v])

  if (!vehicles && !error) {
    return (
      <section className="container-x py-14" aria-busy="true">
        <div className="skeleton aspect-[16/9] w-full" />
        <div className="skeleton mt-8 h-8 w-64" />
        <div className="skeleton mt-3 h-4 w-48" />
      </section>
    )
  }
  if (error && !vehicles) {
    return <section className="mx-auto max-w-3xl px-4 py-20"><ErrorRetry message={error} onRetry={reload} /></section>
  }
  if (!v) {
    return (
      <section className="mx-auto max-w-2xl px-4 py-24 text-center">
        <h1 className="h1">This car isn’t on the list</h1>
        <p className="mt-3 text-neutral-600">See the cars that are available instead.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link to="/cars" className="btn btn-dark">View all cars</Link>
          <a href={telHref(settings.phone)} className="btn btn-outline">
            <Phone className="h-4 w-4" /> {settings.phone}
          </a>
        </div>
      </section>
    )
  }

  const days = Math.max(1, Math.min(60, Number(form.passengers) || 1))
  const total = days * v.pricePerDay
  const others = vehicles.filter((car) => car.id !== v.id && car.status === 'available').slice(0, 3)

  async function submit(e) {
    e.preventDefault()
    const errs = {}
    if (form.name.trim().length < 2) errs.name = 'Please enter your name'
    if (!/^[+]?[\d\s()-]{10,16}$/.test(form.phone.trim())) errs.phone = 'Enter a valid phone number'
    setErrors(errs)
    if (Object.keys(errs).length) return
    setSending(true)
    const lines = [
      `Hi ${settings.businessName}, I want to rent the ${v.name} (${inr(v.pricePerDay)}/day) for ${days} day${days === 1 ? '' : 's'}.`,
      `Name: ${form.name.trim()}`,
      form.pickup && `Deliver to: ${form.pickup}`,
      form.travelAt && `Need it from: ${fmtDateTime(form.travelAt)}`,
      form.drop && `Return / collect from: ${form.drop}`,
      `Total: ${inr(total)} + ${inr(v.deposit)} refundable deposit`,
      form.note && `Note: ${form.note}`,
    ].filter(Boolean).join('\n')
    const waWindow = window.open('', '_blank')
    try {
      await api.post('/api/inquiries', { ...form, vehicleId: v.id, vehicleName: v.name, passengers: days })
      if (waWindow) waWindow.location.href = waHref(settings.whatsapp, lines)
      else window.location.assign(waHref(settings.whatsapp, lines))
      const { default: Swal } = await import('sweetalert2')
      await Swal.fire({
        icon: 'success', title: 'Request sent',
        text: 'We have your booking request. WhatsApp is open with your details — just press send there too.',
        confirmButtonText: 'Done', confirmButtonColor: '#141311',
      })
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
    <>
      <section className="container-x pb-24 pt-8 md:pt-12">
        <Link to="/cars" className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-neutral-500 hover:text-ink">
          <ArrowLeft className="h-4 w-4" /> All cars
        </Link>

        <Reveal className="mt-4 overflow-hidden bg-cream">
          {v.imageUrl
            ? <img src={v.imageUrl} alt={`${v.name} rental car in Calicut`} width="1600" height="900" decoding="async"
                className="aspect-[16/10] w-full object-cover md:aspect-[21/10]" />
            : <div className="flex aspect-[16/10] w-full items-center justify-center text-sm font-semibold text-taupe md:aspect-[21/10]">V4 Cab</div>}
        </Reveal>

        <div className="mt-10 grid items-start gap-12 lg:grid-cols-[1fr_400px] lg:gap-16">
          <div>
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h1 className="display text-[34px] text-ink md:text-[44px]">{v.name}</h1>
                <p className="mt-2 text-[15px] text-neutral-500">{specLine(v)}</p>
                <p className="mt-2"><StatusDot v={v} /></p>
              </div>
              <p className="num text-2xl font-semibold text-ink">
                {inr(v.pricePerDay)}<span className="text-sm font-normal text-neutral-500"> /day</span>
              </p>
            </div>

            <dl className="mt-10 grid grid-cols-3 gap-6 border-y border-neutral-200 py-6">
              <div>
                <dt className="meta-label">Km included</dt>
                <dd className="num mt-1.5 text-lg font-semibold text-ink">{v.kmPerDay} /day</dd>
              </div>
              <div>
                <dt className="meta-label">Deposit</dt>
                <dd className="num mt-1.5 text-lg font-semibold text-ink">{inr(v.deposit)}</dd>
              </div>
              <div>
                <dt className="meta-label">Extra km</dt>
                <dd className="num mt-1.5 text-lg font-semibold text-ink">{inr(v.extraKmRate)}/km</dd>
              </div>
            </dl>

            {v.description && <p className="mt-8 max-w-xl leading-relaxed text-neutral-600">{v.description}</p>}
            <p className="mt-8 max-w-xl text-sm leading-relaxed text-neutral-500">
              Delivered to {settings.serviceArea.toLowerCase()}. Licence and ID at handover.
              Deposit returned when the car comes back.
            </p>
          </div>

          <form id="book" onSubmit={submit} noValidate className="scroll-mt-24 lg:sticky lg:top-24">
            <h2 className="text-xl font-semibold text-ink">Book this car</h2>
            <p className="mt-1.5 text-sm text-neutral-500">No payment now. We confirm on WhatsApp.</p>
            <div className="mt-6 space-y-4">
              <div>
                <label htmlFor="bk-name" className={labelCls}>Your name</label>
                <input id="bk-name" className={inputCls} value={form.name} onChange={set('name')}
                  placeholder="Full name" autoComplete="name" />
                <FieldError>{errors.name}</FieldError>
              </div>
              <div>
                <label htmlFor="bk-phone" className={labelCls}>Phone / WhatsApp</label>
                <input id="bk-phone" className={inputCls} value={form.phone} onChange={set('phone')}
                  placeholder="+91 …" inputMode="tel" autoComplete="tel" />
                <FieldError>{errors.phone}</FieldError>
              </div>
              <div>
                <label htmlFor="bk-pickup" className={labelCls}>Deliver to</label>
                <input id="bk-pickup" className={inputCls} value={form.pickup} onChange={set('pickup')}
                  placeholder="Calicut Airport, home, hotel…" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="bk-when" className={labelCls}>From</label>
                  <input id="bk-when" type="datetime-local" className={inputCls} value={form.travelAt} onChange={set('travelAt')} />
                </div>
                <div>
                  <label htmlFor="bk-days" className={labelCls}>Days</label>
                  <input id="bk-days" type="number" min="1" max="60" className={inputCls}
                    value={form.passengers} onChange={set('passengers')} />
                </div>
              </div>
              <div>
                <label htmlFor="bk-drop" className={labelCls}>Return to</label>
                <input id="bk-drop" className={inputCls} value={form.drop} onChange={set('drop')}
                  placeholder="Same place, or tell us where" />
              </div>
              <div>
                <label htmlFor="bk-note" className={labelCls}>Note <span className="font-normal text-neutral-400">(optional)</span></label>
                <textarea id="bk-note" rows="2" className={inputCls} value={form.note} onChange={set('note')}
                  placeholder="Flight number, anything else…" />
              </div>
            </div>

            <p className="num mt-6 flex items-baseline justify-between border-t border-neutral-200 pt-4 text-[15px]">
              <span className="text-neutral-600">{days} {days === 1 ? 'day' : 'days'} × {inr(v.pricePerDay)}</span>
              <span className="font-semibold text-ink">{inr(total)}</span>
            </p>
            <p className="num mt-1.5 flex items-baseline justify-between text-[15px]">
              <span className="text-neutral-600">+ refundable deposit</span>
              <span className="font-semibold text-ink">{inr(v.deposit)}</span>
            </p>

            <button type="submit" disabled={sending} className="btn btn-whatsapp mt-6 w-full">
              {sending ? <Spinner label="Sending…" /> : <><MessageCircle className="h-4 w-4" /> Book on WhatsApp</>}
            </button>
            <a href={telHref(settings.phone)} className="btn btn-outline mt-2.5 w-full">
              <Phone className="h-4 w-4" /> Call {settings.phone}
            </a>
          </form>
        </div>
      </section>

      {others.length > 0 && (
        <section className="container-x border-t border-neutral-200 py-16 md:py-20">
          <Reveal><h2 className="h2">Also available</h2></Reveal>
          <div className="mt-10 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {others.map((car, i) => <CarCard key={car.id} v={car} index={i} />)}
          </div>
        </section>
      )}

      <div className="glass fixed inset-x-3 z-30 flex items-center justify-between gap-3 border border-white/10 px-4 py-2.5 text-white lg:hidden"
        style={{ bottom: 'calc(4.625rem + env(safe-area-inset-bottom))' }}>
        <p className="num text-[15px] font-semibold leading-tight">
          {inr(v.pricePerDay)}<span className="text-[13px] font-normal text-neutral-400"> /day</span>
        </p>
        <a href="#book" className="btn btn-light btn-sm">Book</a>
      </div>
    </>
  )
}
