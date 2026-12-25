import { useEffect, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { BadgeCheck, ChevronRight, MessageCircle, Phone, X } from 'lucide-react'
import { api, fmtDateTime, inr, telHref, waHref } from '../../api.js'
import { ErrorRetry, FieldError, Spinner, StatusBadge, inputCls, labelCls } from '../../components/ui.jsx'
import { CarCard, Eyebrow, Reveal, SpecItems, usePageTitle, useSite } from './shared.jsx'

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
      <section className="container-x py-8" aria-busy="true">
        <div className="skeleton h-4 w-48" />
        <div className="mt-4 grid gap-8 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <div className="skeleton aspect-[16/10] w-full" />
            <div className="skeleton mt-5 h-7 w-64" />
            <div className="skeleton mt-3 h-24 w-full" />
          </div>
          <div className="skeleton h-96 w-full" />
        </div>
      </section>
    )
  }
  if (error && !vehicles) {
    return <section className="mx-auto max-w-3xl px-4 py-16"><ErrorRetry message={error} onRetry={reload} /></section>
  }
  if (!v) {
    return (
      <section className="mx-auto max-w-2xl px-4 py-16 text-center">
        <Eyebrow>Not found</Eyebrow>
        <h1 className="h1 mt-3">This car isn’t on the list</h1>
        <p className="body-text mx-auto mt-3 max-w-md">
          It may have been removed from the fleet. See the cars that are available instead,
          or call us and we will help you pick one.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2.5">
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
  const specs = [
    ['Type', v.type], ['Seats', `${v.seats} people`], ['Fuel', v.fuel],
    ['Gearbox', v.transmission], ['Air conditioning', v.ac ? 'Yes' : 'No'],
    ['Luggage space', v.luggage ? `${v.luggage} bags` : '—'],
    ['Km included', `${v.kmPerDay} km per day`], ['Extra km rate', `${inr(v.extraKmRate)} per km`],
  ]
  const others = vehicles.filter((car) => car.id !== v.id && car.status === 'available').slice(0, 3)
  const features = (v.features || '').split(',').map((f) => f.trim()).filter(Boolean)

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
      <section className="container-x pb-24 pt-5 lg:pb-14 lg:pt-7">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1 text-sm text-neutral-500">
          <Link to="/" className="inline-flex min-h-9 items-center hover:text-ink hover:underline hover:underline-offset-4">Home</Link>
          <ChevronRight className="h-3.5 w-3.5 text-neutral-300" />
          <Link to="/cars" className="inline-flex min-h-9 items-center hover:text-ink hover:underline hover:underline-offset-4">Cars</Link>
          <ChevronRight className="h-3.5 w-3.5 text-neutral-300" />
          <span aria-current="page" className="font-medium text-ink">{v.name}</span>
        </nav>

        <div className="mt-3 grid items-start gap-8 lg:grid-cols-[1.2fr_1fr] lg:gap-10">
          <div>
            <Reveal className="relative overflow-hidden border border-neutral-200 bg-cream">
              {v.imageUrl
                ? <img src={v.imageUrl} alt={`${v.name} ${v.type} rental car in Calicut`} width="1200" height="750" decoding="async"
                    className="aspect-[16/10] w-full object-cover" />
                : <div className="flex aspect-[16/10] w-full items-center justify-center text-sm font-semibold text-taupe">V4 Cab</div>}
              <span className="absolute left-3 top-3"><StatusBadge status={v.status} pulse /></span>
            </Reveal>

            <div className="mt-5 flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="meta-label">{v.type} · Self-drive</p>
                <h1 className="mt-1 text-[28px] font-bold leading-tight tracking-tight text-ink">{v.name}</h1>
              </div>
              <p className="num text-xl font-bold text-ink">
                {inr(v.pricePerDay)}<span className="text-sm font-medium text-neutral-500"> /day</span>
              </p>
            </div>
            <SpecItems v={v} className="mt-3 max-w-md" />
            {v.status !== 'available' && (v.statusNote || v.availableFrom) && (
              <p className="mt-4 border border-[#e3d3ae] bg-[#faf4e3] px-3.5 py-2.5 text-sm text-neutral-700">
                <strong className="text-ink">{v.statusNote || `Free from ${fmtDateTime(v.availableFrom)}`}.</strong>{' '}
                You can still book ahead — we will hold the car for your dates and confirm on the call.
              </p>
            )}
            {v.description && <p className="body-text mt-4 max-w-2xl">{v.description}</p>}
            {features.length > 0 && (
              <ul className="mt-4 flex flex-wrap gap-2">
                {features.map((f) => (
                  <li key={f} className="flex items-center gap-1.5 border border-neutral-200 bg-white px-2.5 py-1 text-[13px] text-neutral-700">
                    <BadgeCheck className="h-3.5 w-3.5 text-[#9a7a3f]" /> {f}
                  </li>
                ))}
              </ul>
            )}

            <h2 className="h3 mt-9">Specifications</h2>
            <div className="mt-3 overflow-x-auto border border-neutral-200 bg-white">
              <table className="data-table">
                <tbody>
                  {specs.map(([k, val]) => (
                    <tr key={k}>
                      <th scope="row" className="w-2/5 font-medium text-neutral-500">{k}</th>
                      <td className="font-semibold text-ink">{val}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <h2 className="h3 mt-9">Price breakdown</h2>
            <div className="mt-3 overflow-x-auto border border-neutral-200 bg-white">
              <table className="data-table">
                <tbody>
                  <tr><td className="text-neutral-600">Rent per day</td><td className="font-semibold text-ink">{inr(v.pricePerDay)}</td></tr>
                  <tr><td className="text-neutral-600">Km included</td><td className="font-semibold text-ink">{v.kmPerDay} km / day</td></tr>
                  <tr><td className="text-neutral-600">Extra kilometres</td><td className="font-semibold text-ink">{inr(v.extraKmRate)} / km</td></tr>
                  <tr><td className="text-neutral-600">Refundable deposit</td><td className="font-semibold text-ink">{inr(v.deposit)}</td></tr>
                  <tr><td className="text-neutral-600">Delivery &amp; collection</td><td className="font-semibold text-ink">Calicut city &amp; airport*</td></tr>
                  <tr className="bg-paper">
                    <td className="font-semibold text-ink">Example: 3 days ({v.kmPerDay * 3} km included)</td>
                    <td className="font-bold text-ink">{inr(v.pricePerDay * 3)} + {inr(v.deposit)} deposit</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="meta mt-2.5">*Delivery terms confirmed on the call. No advance payment to reserve.</p>

            <div className="mt-9 grid gap-8 sm:grid-cols-2">
              <div>
                <h2 className="h3">Included</h2>
                <ul className="mt-3 space-y-2 text-[15px] text-neutral-700">
                  {[
                    `${v.kmPerDay} km per day of driving`,
                    'Delivery and collection in Calicut / airport*',
                    'Valid insurance and vehicle papers',
                    'Clean, serviced, fuel-checked car',
                  ].map((t) => (
                    <li key={t} className="flex gap-2">
                      <BadgeCheck className="mt-0.5 h-4 w-4 flex-none text-[#9a7a3f]" /> {t}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h2 className="h3">Not included</h2>
                <ul className="mt-3 space-y-2 text-[15px] text-neutral-700">
                  {[
                    'Fuel during your rental',
                    'Tolls (Fastag) and parking charges',
                    `Km beyond ${v.kmPerDay}/day at ${inr(v.extraKmRate)}/km`,
                    'Driver — this is a self-drive rental',
                  ].map((t) => (
                    <li key={t} className="flex gap-2">
                      <X className="mt-0.5 h-4 w-4 flex-none text-neutral-400" /> {t}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-9 border border-neutral-200 bg-white p-5">
              <h2 className="h3">Delivery &amp; return</h2>
              <p className="body-text mt-2">
                We deliver to {settings.serviceArea.toLowerCase()}, your home, hotel or office.
                At handover we check the car together, note the fuel level and odometer, and take
                your licence, ID and deposit. When you are done, we collect the car from the
                airport or wherever you say, check it again with you, and return your deposit.
              </p>
              <p className="body-text mt-2">
                Running late or need more days? Call us before your return time — extensions are
                at the same per-day rate, subject to the next booking.
              </p>
            </div>
          </div>

          <form id="book" onSubmit={submit} noValidate
            className="scroll-mt-28 border border-neutral-200 bg-white p-5 lg:sticky lg:top-28">
            <h2 className="h3">Book the {v.name}</h2>
            <p className="meta mt-1">
              Fill this in and we open WhatsApp with your details ready to send.
              No payment now — we confirm availability and final price on the call.
            </p>
            <div className="mt-5 space-y-4">
              <div>
                <label htmlFor="bk-name" className={labelCls}>Your name</label>
                <input id="bk-name" className={inputCls} value={form.name} onChange={set('name')}
                  placeholder="Full name" autoComplete="name" />
                <FieldError>{errors.name}</FieldError>
              </div>
              <div>
                <label htmlFor="bk-phone" className={labelCls}>Phone / WhatsApp number</label>
                <input id="bk-phone" className={inputCls} value={form.phone} onChange={set('phone')}
                  placeholder="+91 …" inputMode="tel" autoComplete="tel" />
                <p className="meta mt-1">We call this number to confirm your car.</p>
                <FieldError>{errors.phone}</FieldError>
              </div>
              <div>
                <label htmlFor="bk-pickup" className={labelCls}>Deliver the car to</label>
                <input id="bk-pickup" className={inputCls} value={form.pickup} onChange={set('pickup')}
                  placeholder="Calicut Airport, home, hotel…" />
                <p className="meta mt-1">Airport, home, hotel or office — anywhere in Calicut.</p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="bk-when" className={labelCls}>Need it from</label>
                  <input id="bk-when" type="datetime-local" className={inputCls} value={form.travelAt} onChange={set('travelAt')} />
                </div>
                <div>
                  <label htmlFor="bk-days" className={labelCls}>Number of days</label>
                  <input id="bk-days" type="number" min="1" max="60" className={inputCls}
                    value={form.passengers} onChange={set('passengers')} />
                </div>
              </div>
              <div>
                <label htmlFor="bk-drop" className={labelCls}>Return / we collect from</label>
                <input id="bk-drop" className={inputCls} value={form.drop} onChange={set('drop')}
                  placeholder="Same place, or tell us where" />
              </div>
              <div>
                <label htmlFor="bk-note" className={labelCls}>Note <span className="font-normal text-neutral-400">(optional)</span></label>
                <textarea id="bk-note" rows="2" className={inputCls} value={form.note} onChange={set('note')}
                  placeholder="Flight number, child seat, anything else…" />
              </div>
            </div>

            <dl className="mt-5 divide-y divide-neutral-100 border-t border-neutral-200 text-[15px]">
              <div className="flex justify-between py-2.5">
                <dt className="text-neutral-600">Rent · {days} {days === 1 ? 'day' : 'days'} × {inr(v.pricePerDay)}</dt>
                <dd className="num font-semibold text-ink">{inr(total)}</dd>
              </div>
              <div className="flex justify-between py-2.5">
                <dt className="text-neutral-600">Km included</dt>
                <dd className="num font-semibold text-ink">{v.kmPerDay * days} km</dd>
              </div>
              <div className="flex justify-between py-2.5">
                <dt className="text-neutral-600">Refundable deposit</dt>
                <dd className="num font-semibold text-ink">{inr(v.deposit)}</dd>
              </div>
              <div className="flex justify-between py-2.5">
                <dt className="font-semibold text-ink">Payable at handover</dt>
                <dd className="num font-bold text-ink">{inr(total + v.deposit)}</dd>
              </div>
            </dl>

            <button type="submit" disabled={sending} className="btn btn-whatsapp mt-4 w-full">
              {sending ? <Spinner label="Sending…" /> : <><MessageCircle className="h-4 w-4" /> Book on WhatsApp</>}
            </button>
            <a href={telHref(settings.phone)} className="btn btn-outline mt-2.5 w-full">
              <Phone className="h-4 w-4" /> Call {settings.phone}
            </a>
            <p className="meta mt-3 text-center">
              Licence + ID proof needed at handover. Deposit returned at drop-off.
            </p>
          </form>
        </div>
      </section>

      {others.length > 0 && (
        <section className="border-t border-neutral-200 bg-cream/50">
          <div className="container-x py-12 lg:py-14">
            <Reveal>
              <Eyebrow>Also available</Eyebrow>
              <h2 className="h2 mt-2">Other cars ready now</h2>
            </Reveal>
            <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {others.map((car, i) => <CarCard key={car.id} v={car} index={i} />)}
            </div>
          </div>
        </section>
      )}

      <div className="fixed inset-x-3 z-30 flex items-center justify-between gap-3 border border-neutral-200 bg-white px-4 py-2.5 shadow-[0_4px_20px_rgba(0,0,0,0.12)] lg:hidden"
        style={{ bottom: 'calc(4.625rem + env(safe-area-inset-bottom))' }}>
        <p className="num text-[15px] font-bold leading-tight text-ink">
          {inr(v.pricePerDay)}<span className="text-[13px] font-medium text-neutral-500"> /day</span>
          <span className="meta block font-normal">Deposit {inr(v.deposit)} refundable</span>
        </p>
        <a href="#book" className="btn btn-dark btn-sm">Book this car</a>
      </div>
    </>
  )
}
