import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import {
  Phone, MessageCircle, Car, Search, SlidersHorizontal, X, MapPin, Clock,
  ArrowRight, ArrowUpRight, Menu, KeyRound, Plane, CalendarDays,
} from 'lucide-react'
import toast from 'react-hot-toast'
import { api, inr, telHref, waHref, fmtDateTime } from '../api.js'
import { Logo, StatusBadge, VehicleSkeleton, ErrorRetry, Spinner, CrossfadeIcon, spring, softSpring, inputCls, labelCls, FieldError } from '../components/ui.jsx'

const TYPES = ['All', 'Hatchback', 'Sedan', 'SUV', 'MUV', 'Luxury']
const FALLBACK_SETTINGS = {
  businessName: 'V4 Cab', phone: '+91 90000 00000', whatsapp: '919000000000', email: '',
  address: '', serviceArea: 'Calicut International Airport & Calicut city',
  tagline: 'Self-drive rental cars, delivered to you',
  heroTitle: 'Your rental car, delivered to you.',
  heroSubtitle: 'Landing at Calicut Airport? We bring the car to you, hand over the key, and you drive. Per-day prices, no sign-up.',
}
const waText = (s, extra = '') => `Hi ${s.businessName}, I need a rental car.${extra}`

export default function Home() {
  const [settings, setSettings] = useState(FALLBACK_SETTINGS)
  const [vehicles, setVehicles] = useState(null)
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')
  const [type, setType] = useState('All')
  const [onlyAvailable, setOnlyAvailable] = useState(false)
  const [seats, setSeats] = useState(0)
  const [fuel, setFuel] = useState('All')
  const [sort, setSort] = useState('recommended')
  const [moreFilters, setMoreFilters] = useState(false)
  const [selected, setSelected] = useState(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const reduce = useReducedMotion()

  const load = useCallback(async () => {
    try {
      const [v, s] = await Promise.all([api.get('/api/vehicles'), api.get('/api/settings')])
      setError(''); setVehicles(v.vehicles)
      if (s.settings) setSettings(s.settings)
    } catch (e) { setError(e.message) }
  }, [])
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { load() }, [load])

  const filtered = useMemo(() => {
    if (!vehicles) return []
    let list = vehicles.filter((v) =>
      (type === 'All' || v.type === type) &&
      (!onlyAvailable || v.status === 'available') &&
      (seats === 0 || v.seats >= seats) &&
      (fuel === 'All' || v.fuel === fuel) &&
      (`${v.name} ${v.type} ${v.fuel} ${v.transmission}`.toLowerCase().includes(query.trim().toLowerCase())))
    if (sort === 'price-low') list = [...list].sort((a, b) => a.pricePerDay - b.pricePerDay)
    if (sort === 'price-high') list = [...list].sort((a, b) => b.pricePerDay - a.pricePerDay)
    if (sort === 'seats') list = [...list].sort((a, b) => b.seats - a.seats)
    return list
  }, [vehicles, type, onlyAvailable, seats, fuel, query, sort])

  const availableCount = vehicles?.filter((v) => v.status === 'available').length ?? 0
  const fromPrice = vehicles?.length ? Math.min(...vehicles.map((v) => v.pricePerDay)) : null
  const scrollToCars = () => document.getElementById('cars')?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' })

  return (
    <div className="min-h-dvh pb-20 md:pb-0">
      <header className="glass-light sticky top-0 z-40 border-b border-neutral-200">
        <div className="mx-auto flex min-h-16 max-w-6xl items-center justify-between gap-3 px-4 md:px-6">
          <a href="#top" aria-label={`${settings.businessName} home`}><Logo /></a>
          <nav className="hidden items-center gap-8 text-sm font-medium md:flex" aria-label="Main">
            <a className="hover:opacity-60" href="#cars">Cars</a>
            <a className="hover:opacity-60" href="#how">How it works</a>
            <a className="hover:opacity-60" href="#contact">Contact</a>
          </nav>
          <div className="flex items-center gap-2">
            <a href={telHref(settings.phone)} className="hidden min-h-11 items-center gap-2 rounded-[4px] bg-neutral-950 px-5 text-sm font-semibold text-white transition active:scale-95 sm:inline-flex">
              <Phone className="h-4 w-4" /> {settings.phone}
            </a>
            <button className="inline-flex h-11 w-11 items-center justify-center md:hidden"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen}
              onClick={() => setMenuOpen((o) => !o)}>
              <CrossfadeIcon show={menuOpen} a={<Menu className="h-6 w-6" />} b={<X className="h-6 w-6" />} />
            </button>
          </div>
        </div>
        <AnimatePresence>
          {menuOpen && (
            <motion.nav initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
              transition={softSpring} className="overflow-hidden border-t border-neutral-200 md:hidden" aria-label="Mobile">
              <div className="px-4 py-2">
                {[['#cars', 'Cars & prices'], ['#how', 'How it works'], ['#contact', 'Contact']].map(([href, label]) => (
                  <a key={href} href={href} onClick={() => setMenuOpen(false)} className="flex min-h-12 items-center border-b border-neutral-100 font-medium last:border-0">{label}</a>
                ))}
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </header>

      {/* Hero */}
      <section id="top" className="mx-auto max-w-6xl px-4 md:px-6">
        <div className="pt-10 md:pt-16">
          <motion.div initial="hidden" animate="show" variants={{ show: { transition: { staggerChildren: reduce ? 0 : 0.1 } } }}>
            {[
              <p key="eyebrow" className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-neutral-500">
                <span className="h-2 w-2 bg-[#f5b301]" /> Self-drive rentals — Calicut
              </p>,
              <h1 key="h" className="mt-4 max-w-3xl text-[42px] font-extrabold uppercase leading-[0.98] tracking-tight sm:text-6xl md:text-7xl">
                {settings.heroTitle}
              </h1>,
              <p key="sub" className="mt-5 max-w-xl text-lg leading-relaxed text-neutral-600">{settings.heroSubtitle}</p>,
              <div key="cta" className="mt-8 flex flex-col gap-3 sm:flex-row">
                <motion.button whileTap={{ scale: 0.97 }} onClick={scrollToCars}
                  className="inline-flex min-h-14 items-center justify-center gap-2 rounded-[4px] bg-neutral-950 px-8 font-semibold text-white">
                  See cars &amp; prices <ArrowRight className="h-5 w-5" />
                </motion.button>
                <a href={waHref(settings.whatsapp, waText(settings))} target="_blank" rel="noreferrer"
                  className="inline-flex min-h-14 items-center justify-center gap-2 rounded-[4px] border border-neutral-950 px-8 font-semibold transition active:scale-95">
                  <MessageCircle className="h-5 w-5" /> WhatsApp
                </a>
              </div>,
            ].map((el, i) => (
              <motion.div key={i} variants={{ hidden: { opacity: 0, y: reduce ? 0 : 18 }, show: { opacity: 1, y: 0, transition: softSpring } }}>{el}</motion.div>
            ))}
          </motion.div>

          <div className="mt-10 grid grid-cols-3 border-y border-neutral-200" aria-live="polite">
            {[
              [Plane, 'Airport delivery', 'Calicut Intl. Airport'],
              [CalendarDays, fromPrice ? `From ${inr(fromPrice)}/day` : 'Per-day pricing', '1 day or many'],
              [KeyRound, vehicles === null && !error ? 'Checking…' : `${availableCount} available now`, 'Key handed to you'],
            ].map(([Icon, big, small], i) => (
              <div key={big} className={`py-4 pr-3 ${i > 0 ? 'border-l border-neutral-200 pl-4' : ''}`}>
                <Icon className="h-5 w-5 text-neutral-400" />
                <p className="mt-2 text-sm font-bold leading-tight sm:text-base">{big}</p>
                <p className="mt-0.5 text-xs text-neutral-500 sm:text-sm">{small}</p>
              </div>
            ))}
          </div>
        </div>

        <motion.div className="mt-8 overflow-hidden"
          initial={reduce ? false : { clipPath: 'inset(0 0 100% 0)' }}
          animate={{ clipPath: 'inset(0 0 0% 0)' }} transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1], delay: 0.15 }}>
          <img src="https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?w=1800&q=80&auto=format&fit=crop"
            alt="Driving a rental car on an open road" className="h-56 w-full object-cover sm:h-80 md:h-[26rem]" />
        </motion.div>
      </section>

      {/* How it works */}
      <section id="how" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-12 md:px-6 md:py-16">
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-neutral-500">How it works</p>
        <h2 className="mt-2 text-3xl font-extrabold uppercase tracking-tight md:text-4xl">Call. We deliver. You drive.</h2>
        <div className="mt-8">
          {[
            ['01', 'Call or WhatsApp', 'Tell us which car, where you need it, and for how many days. Airport, home, hotel — anywhere in Calicut.'],
            ['02', 'We bring the car to you', 'We drop the car where you need it and hand you the key. Bring your driving licence and ID.'],
            ['03', 'Drive, then return', 'Keep it a day or many days. Return it to us, or we collect it from where you are.'],
          ].map(([num, title, text], i) => (
            <motion.div key={num} initial={{ opacity: 0, y: reduce ? 0 : 16 }} whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }} transition={{ ...softSpring, delay: reduce ? 0 : i * 0.08 }}
              className="grid grid-cols-[3rem_1fr] gap-3 border-t border-neutral-200 py-6 last:border-b sm:grid-cols-[5rem_1fr_1.4fr] sm:items-baseline">
              <span className="text-sm font-bold text-neutral-400">{num}</span>
              <h3 className="text-lg font-bold">{title}</h3>
              <p className="col-start-2 leading-relaxed text-neutral-600 sm:col-start-3">{text}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Cars */}
      <section id="cars" className="mx-auto max-w-6xl scroll-mt-24 px-4 pb-14 md:px-6">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-neutral-500">The fleet</p>
            <h2 className="mt-2 text-3xl font-extrabold uppercase tracking-tight md:text-4xl">Cars &amp; per-day prices</h2>
          </div>
          {vehicles && <p className="text-sm font-medium text-neutral-500" aria-live="polite">{filtered.length} of {vehicles.length} shown</p>}
        </div>

        <div className="sticky top-16 z-30 -mx-4 mt-6 border-y border-neutral-200 bg-[#fafaf9]/95 px-4 py-3 backdrop-blur-md md:static md:mx-0 md:border md:bg-white md:px-4">
          <div className="flex gap-2">
            <label className="relative flex-1">
              <span className="sr-only">Search cars</span>
              <Search className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-neutral-400" />
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search Swift, Innova, Thar…"
                className={`${inputCls} pl-10`} type="search" />
            </label>
            <button onClick={() => setMoreFilters((o) => !o)} aria-expanded={moreFilters}
              className="inline-flex min-h-12 items-center gap-2 rounded-[4px] border border-neutral-950 px-4 font-semibold transition active:scale-95">
              <SlidersHorizontal className="h-5 w-5" /><span className="hidden sm:inline">Filters</span>
            </button>
          </div>
          <div className="mt-2 flex gap-5 overflow-x-auto [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" role="group" aria-label="Car type">
            {TYPES.map((t) => (
              <button key={t} onClick={() => setType(t)} aria-pressed={type === t}
                className={`min-h-11 flex-none border-b-2 text-sm font-semibold transition ${type === t ? 'border-neutral-950 text-neutral-950' : 'border-transparent text-neutral-500'}`}>
                {t}
              </button>
            ))}
            <button onClick={() => setOnlyAvailable((o) => !o)} aria-pressed={onlyAvailable}
              className={`inline-flex min-h-11 flex-none items-center gap-2 border-b-2 text-sm font-semibold transition ${onlyAvailable ? 'border-emerald-600 text-neutral-950' : 'border-transparent text-neutral-500'}`}>
              <span className="h-2 w-2 rounded-full bg-emerald-500" /> Available now
            </button>
          </div>
          <AnimatePresence initial={false}>
            {moreFilters && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                transition={softSpring} className="overflow-hidden">
                <div className="grid grid-cols-3 gap-3 pb-1 pt-3">
                  <label><span className={labelCls}>Seats (min)</span>
                    <select className={inputCls} value={seats} onChange={(e) => setSeats(Number(e.target.value))}>
                      <option value={0}>Any</option><option value={5}>5+</option><option value={7}>7+</option>
                    </select></label>
                  <label><span className={labelCls}>Fuel</span>
                    <select className={inputCls} value={fuel} onChange={(e) => setFuel(e.target.value)}>
                      {['All', 'Petrol', 'Diesel', 'CNG', 'Electric', 'Hybrid'].map((f) => <option key={f}>{f}</option>)}
                    </select></label>
                  <label><span className={labelCls}>Sort by</span>
                    <select className={inputCls} value={sort} onChange={(e) => setSort(e.target.value)}>
                      <option value="recommended">Recommended</option>
                      <option value="price-low">Price/day: low → high</option>
                      <option value="price-high">Price/day: high → low</option>
                      <option value="seats">Most seats</option>
                    </select></label>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="mt-6">
          {error ? <ErrorRetry message={error} onRetry={() => { setVehicles(null); setError(''); load() }} />
            : vehicles === null ? (
              <div className="grid gap-px border border-neutral-200 bg-neutral-200 sm:grid-cols-2 lg:grid-cols-3" aria-label="Loading cars">
                {[1, 2, 3, 4, 5, 6].map((i) => <VehicleSkeleton key={i} />)}
              </div>
            ) : filtered.length === 0 ? (
              <div className="border border-neutral-200 bg-white p-8 text-center">
                <Car className="mx-auto h-10 w-10 text-neutral-300" />
                <p className="mt-3 text-lg font-bold">No cars match</p>
                <p className="mt-1 text-neutral-500">Try removing a filter — or call us, we may have something coming back.</p>
                <a href={telHref(settings.phone)} className="mt-5 inline-flex min-h-12 items-center gap-2 rounded-[4px] bg-neutral-950 px-6 font-semibold text-white active:scale-95 transition">
                  <Phone className="h-5 w-5" /> Call {settings.phone}
                </a>
              </div>
            ) : (
              <motion.div layout className="grid gap-px border border-neutral-200 bg-neutral-200 sm:grid-cols-2 lg:grid-cols-3">
                <AnimatePresence mode="popLayout">
                  {filtered.map((v, i) => (
                    <VehicleCard key={v.id} v={v} index={i} reduce={reduce} onOpen={() => setSelected(v)} />
                  ))}
                </AnimatePresence>
              </motion.div>
            )}
        </div>

        <p className="mt-6 max-w-3xl text-sm leading-relaxed text-neutral-500">
          <strong className="text-neutral-900">Good to know:</strong> price is per day and includes a daily km limit
          (extra km charged per km). A refundable security deposit and your driving licence + ID are needed at handover.
          Fuel, toll and parking are yours. Delivery within Calicut city and Calicut International Airport —
          final price always confirmed on call before we bring the car.
        </p>
      </section>

      <footer id="contact" className="scroll-mt-24 bg-neutral-950 text-white">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 md:grid-cols-3 md:px-6">
          <div>
            <Logo dark />
            <p className="mt-4 max-w-xs leading-relaxed text-neutral-400">{settings.tagline}. One day or many — the key is yours.</p>
          </div>
          <div>
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-neutral-500">Contact</h3>
            <ul className="mt-3 text-neutral-300">
              <li><a className="inline-flex min-h-11 items-center gap-2 font-medium hover:text-white" href={telHref(settings.phone)}><Phone className="h-4 w-4" /> {settings.phone}</a></li>
              <li><a className="inline-flex min-h-11 items-center gap-2 font-medium hover:text-white" href={waHref(settings.whatsapp, waText(settings))} target="_blank" rel="noreferrer"><MessageCircle className="h-4 w-4" /> WhatsApp</a></li>
              {settings.email && <li className="py-2">{settings.email}</li>}
            </ul>
          </div>
          <div>
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-neutral-500">Delivery area</h3>
            <p className="mt-3 flex gap-2 leading-relaxed text-neutral-300"><MapPin className="mt-0.5 h-4 w-4 flex-none" /> {settings.serviceArea || 'Call us to check your area.'}</p>
            {settings.address && <p className="mt-2 text-neutral-500">{settings.address}</p>}
          </div>
        </div>
        <p className="border-t border-white/10 py-4 text-center text-sm text-neutral-500">
          © {new Date().getFullYear()} {settings.businessName}. Prices are indicative; final price confirmed on call.
        </p>
      </footer>

      <nav className="glass fixed inset-x-0 bottom-0 z-40 grid grid-cols-3 border-t border-white/10 text-white md:hidden"
        aria-label="Quick actions" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
        <a href={telHref(settings.phone)} className="flex min-h-16 flex-col items-center justify-center gap-0.5 text-sm font-semibold active:bg-white/10">
          <Phone className="h-5 w-5" /> Call
        </a>
        <a href={waHref(settings.whatsapp, waText(settings))} target="_blank" rel="noreferrer"
          className="flex min-h-16 flex-col items-center justify-center gap-0.5 text-sm font-semibold active:bg-white/10">
          <MessageCircle className="h-5 w-5" /> WhatsApp
        </a>
        <button onClick={scrollToCars} className="flex min-h-16 flex-col items-center justify-center gap-0.5 text-sm font-semibold active:bg-white/10">
          <Car className="h-5 w-5" /> Cars
        </button>
      </nav>

      <AnimatePresence>
        {selected && (
          <VehicleDetail key={selected.id} v={selected} settings={settings} reduce={reduce}
            onClose={() => setSelected(null)} />
        )}
      </AnimatePresence>
    </div>
  )
}

function VehicleImage({ v, className }) {
  const [failed, setFailed] = useState(false)
  if (!v.imageUrl || failed) {
    return (
      <div className={`${className} flex items-center justify-center bg-neutral-900`} aria-hidden="true">
        <Car className="h-14 w-14 text-neutral-600" />
      </div>
    )
  }
  return <img src={v.imageUrl} alt={v.name} loading="lazy" onError={() => setFailed(true)} className={`${className} object-cover`} />
}

const specLine = (v) => [`${v.seats} seats`, v.fuel, v.transmission, v.ac && 'AC', `${v.luggage} bags`].filter(Boolean).join('  ·  ')

function VehicleCard({ v, index, reduce, onOpen }) {
  return (
    <motion.article layout layoutId={reduce ? undefined : `vehicle-${v.id}`}
      initial={{ opacity: 0, y: reduce ? 0 : 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
      transition={{ ...softSpring, delay: reduce ? 0 : Math.min(index, 6) * 0.05 }}
      className="bg-white">
      <button onClick={onOpen} className="group block w-full text-left" aria-label={`View ${v.name} details and book`}>
        <span className="relative block overflow-hidden">
          <VehicleImage v={v} className="aspect-[16/10] w-full transition duration-500 group-hover:scale-[1.03]" />
          <span className="absolute left-3 top-3"><StatusBadge status={v.status} /></span>
        </span>
        <span className="block p-5">
          <span className="flex items-baseline justify-between gap-3">
            <span className="text-lg font-bold leading-tight">{v.name}</span>
            <span className="flex-none text-[11px] font-semibold uppercase tracking-[0.14em] text-neutral-400">{v.type}</span>
          </span>
          <span className="mt-1.5 block text-sm text-neutral-500">{specLine(v)}</span>
          {v.status !== 'available' && (v.availableFrom || v.statusNote) && (
            <span className="mt-2 flex items-center gap-1.5 text-sm font-medium text-neutral-500">
              <Clock className="h-4 w-4" />
              {v.availableFrom ? `Free from ${fmtDateTime(v.availableFrom)}` : v.statusNote}
            </span>
          )}
          <span className="mt-5 flex items-end justify-between border-t border-neutral-100 pt-4">
            <span>
              <span className="text-2xl font-extrabold tracking-tight">{inr(v.pricePerDay)}</span>
              <span className="text-sm font-medium text-neutral-500"> /day</span>
              {v.kmPerDay > 0 && <span className="block text-xs text-neutral-400">{v.kmPerDay} km/day included</span>}
            </span>
            <span className="inline-flex min-h-11 items-center gap-1.5 rounded-[4px] border border-neutral-950 px-4 text-sm font-semibold transition group-hover:bg-neutral-950 group-hover:text-white">
              Book <ArrowUpRight className="h-4 w-4" />
            </span>
          </span>
        </span>
      </button>
    </motion.article>
  )
}

function VehicleDetail({ v, settings, reduce, onClose }) {
  const [form, setForm] = useState({ name: '', phone: '', pickup: '', drop: '', travelAt: '', passengers: 1, note: '' })
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [done, setDone] = useState(false)
  const closeRef = useRef(null)

  useEffect(() => {
    closeRef.current?.focus()
    const onKey = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = '' }
  }, [onClose])

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))
  const days = Math.max(1, Number(form.passengers) || 1)

  async function submit(e) {
    e.preventDefault()
    const errs = {}
    if (form.name.trim().length < 2) errs.name = 'Please enter your name'
    if (!/^[+]?[\d\s()-]{10,16}$/.test(form.phone.trim())) errs.phone = 'Enter a valid 10-digit phone number'
    setErrors(errs)
    if (Object.keys(errs).length) return
    setSubmitting(true)
    const waWindow = window.open('', '_blank')
    const lines = [
      `Hi ${settings.businessName}, I want to rent the ${v.name} (${inr(v.pricePerDay)}/day) for ${days} day${days === 1 ? '' : 's'}.`,
      `Name: ${form.name}`, `Phone: ${form.phone}`,
      form.pickup && `Deliver car to: ${form.pickup}`,
      form.travelAt && `Need it from: ${fmtDateTime(form.travelAt)}`,
      form.drop && `Return / collect from: ${form.drop}`,
      form.note && `Note: ${form.note}`,
    ].filter(Boolean).join('\n')
    try {
      await api.post('/api/inquiries', { ...form, vehicleId: v.id, vehicleName: v.name, passengers: days })
      setDone(true)
      toast.success('Request sent! Opening WhatsApp…')
      if (waWindow) waWindow.location.href = waHref(settings.whatsapp, lines)
      else window.location.href = waHref(settings.whatsapp, lines)
      const { default: Swal } = await import('sweetalert2')
      await Swal.fire({
        icon: 'success', title: 'Request sent',
        text: 'We saved your details and opened WhatsApp. Just press send there — or call us directly.',
        confirmButtonText: 'Done', confirmButtonColor: '#0b0b0b',
      })
      onClose()
    } catch (err) {
      waWindow?.close()
      toast.error(err.message)
      import('sweetalert2').then(({ default: Swal }) => Swal.fire({ icon: 'error', title: 'Could not send', text: `${err.message} You can still call or WhatsApp us directly.`, confirmButtonColor: '#0b0b0b' }))
    } finally { setSubmitting(false) }
  }

  return (
    <motion.div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-label={`${v.name} details`}>
      <motion.button aria-label="Close" onClick={onClose} className="absolute inset-0 bg-neutral-950/60"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
      <motion.div layoutId={reduce ? undefined : `vehicle-${v.id}`}
        drag={reduce ? false : 'y'} dragConstraints={{ top: 0, bottom: 0 }} dragElastic={0.25}
        onDragEnd={(_, info) => { if (info.offset.y > 110) onClose() }}
        initial={reduce ? { opacity: 0 } : { y: 60, opacity: 0.6 }}
        animate={{ y: 0, opacity: 1 }} exit={reduce ? { opacity: 0 } : { y: 80, opacity: 0 }}
        transition={spring}
        className="relative max-h-[92dvh] w-full max-w-lg overflow-y-auto bg-white shadow-2xl">
        <div className="relative">
          <VehicleImage v={v} className="aspect-[16/9] w-full" />
          <button ref={closeRef} onClick={onClose} aria-label="Close details"
            className="absolute right-3 top-3 inline-flex h-11 w-11 items-center justify-center bg-neutral-950/70 text-white backdrop-blur active:scale-90 transition">
            <X className="h-5 w-5" />
          </button>
          <span className="absolute left-3 top-3"><StatusBadge status={v.status} pulse /></span>
        </div>
        <div className="p-5 pb-28 sm:pb-6 md:p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="text-2xl font-extrabold tracking-tight">{v.name}</h3>
              <p className="mt-0.5 text-sm text-neutral-500">{v.type}{v.features ? ` · ${v.features}` : ''}</p>
            </div>
            <p className="flex-none text-right">
              <span className="block text-2xl font-extrabold tracking-tight">{inr(v.pricePerDay)}<span className="text-sm font-medium text-neutral-500">/day</span></span>
              {v.kmPerDay > 0 && <span className="text-xs text-neutral-400">{v.kmPerDay} km/day included</span>}
            </p>
          </div>
          <p className="mt-3 text-sm text-neutral-600">{specLine(v)}</p>
          <dl className="mt-5 divide-y divide-neutral-100 border-y border-neutral-200 text-sm">
            {v.kmPerDay > 0 && <div className="flex justify-between py-2.5"><dt className="text-neutral-500">Included km</dt><dd className="font-semibold">{v.kmPerDay} km/day</dd></div>}
            {v.extraKmRate > 0 && <div className="flex justify-between py-2.5"><dt className="text-neutral-500">Extra km</dt><dd className="font-semibold">{inr(v.extraKmRate)}/km</dd></div>}
            {v.deposit > 0 && <div className="flex justify-between py-2.5"><dt className="text-neutral-500">Refundable deposit</dt><dd className="font-semibold">{inr(v.deposit)}</dd></div>}
            <div className="flex justify-between py-2.5"><dt className="text-neutral-500">Needed at handover</dt><dd className="font-semibold">Driving licence + ID</dd></div>
            {v.status !== 'available' && (
              <div className="flex justify-between py-2.5"><dt className="text-neutral-500">Availability</dt>
                <dd className="font-semibold">{v.availableFrom ? `Free from ${fmtDateTime(v.availableFrom)}` : 'Currently unavailable'}</dd></div>
            )}
          </dl>

          <form onSubmit={submit} className="mt-6" noValidate>
            <h4 className="text-lg font-bold">Book this car</h4>
            <p className="text-sm text-neutral-500">Tell us where to deliver it. Then WhatsApp opens with your details ready.</p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div><label className={labelCls} htmlFor="inq-name">Your name *</label>
                <input id="inq-name" className={inputCls} value={form.name} onChange={set('name')} autoComplete="name" placeholder="e.g. Arun Kumar" />
                <FieldError>{errors.name}</FieldError></div>
              <div><label className={labelCls} htmlFor="inq-phone">Phone / WhatsApp *</label>
                <input id="inq-phone" className={inputCls} value={form.phone} onChange={set('phone')} autoComplete="tel" inputMode="tel" placeholder="98765 43210" />
                <FieldError>{errors.phone}</FieldError></div>
              <div className="sm:col-span-2"><label className={labelCls} htmlFor="inq-pickup">Deliver car to</label>
                <input id="inq-pickup" className={inputCls} value={form.pickup} onChange={set('pickup')} placeholder="e.g. Calicut International Airport, arrivals" /></div>
              <div><label className={labelCls} htmlFor="inq-when">Need it from</label>
                <input id="inq-when" type="datetime-local" className={inputCls} value={form.travelAt} onChange={set('travelAt')} /></div>
              <div><label className={labelCls} htmlFor="inq-days">How many days?</label>
                <input id="inq-days" type="number" min="1" max="60" className={inputCls} value={form.passengers} onChange={set('passengers')} /></div>
              <div className="sm:col-span-2"><label className={labelCls} htmlFor="inq-drop">Return / we collect from</label>
                <input id="inq-drop" className={inputCls} value={form.drop} onChange={set('drop')} placeholder="Same place, or tell us where" /></div>
              <div className="sm:col-span-2"><label className={labelCls} htmlFor="inq-note">Note (optional)</label>
                <textarea id="inq-note" rows="2" className={inputCls} value={form.note} onChange={set('note')} placeholder="Flight number, child seat, anything else?" /></div>
            </div>
            <p className="mt-4 text-sm text-neutral-500">
              {days} day{days === 1 ? '' : 's'} × {inr(v.pricePerDay)} = <strong className="text-neutral-950">{inr(v.pricePerDay * days)}</strong>
              {v.deposit > 0 && <> + {inr(v.deposit)} refundable deposit</>}
            </p>
            <div className="glass-light fixed inset-x-0 bottom-0 z-10 flex gap-2 border-t border-neutral-200 p-3 sm:static sm:mt-4 sm:border-0 sm:bg-transparent sm:p-0 sm:backdrop-blur-none"
              style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}>
              <a href={telHref(settings.phone)} aria-label={`Call ${settings.businessName}`}
                className="inline-flex min-h-14 w-14 flex-none items-center justify-center rounded-[4px] border border-neutral-950 active:scale-95 transition">
                <Phone className="h-5 w-5" />
              </a>
              <motion.button type="submit" disabled={submitting} whileTap={{ scale: 0.97 }}
                className={`inline-flex min-h-14 flex-1 items-center justify-center gap-2 rounded-[4px] bg-neutral-950 font-semibold text-white disabled:opacity-70 ${done ? 'pulse-once' : ''}`}>
                {done ? 'Sent'
                  : submitting ? <Spinner label="Sending…" />
                  : <><MessageCircle className="h-5 w-5" /> Book on WhatsApp</>}
              </motion.button>
            </div>
          </form>
        </div>
      </motion.div>
    </motion.div>
  )
}
