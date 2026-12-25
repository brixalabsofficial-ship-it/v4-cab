import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import {
  Phone, MessageCircle, Car, Users, Fuel, Cog, Snowflake, Luggage, Search, SlidersHorizontal,
  X, MapPin, Clock, IndianRupee, CheckCircle2, ChevronDown, Menu, ArrowRight, ShieldCheck, Sparkles,
} from 'lucide-react'
import toast from 'react-hot-toast'
import { api, inr, telHref, waHref, fmtDateTime } from '../api.js'
import { Logo, StatusBadge, VehicleSkeleton, ErrorRetry, Spinner, CrossfadeIcon, spring, softSpring, inputCls, labelCls, FieldError } from '../components/ui.jsx'

const TYPES = ['All', 'Hatchback', 'Sedan', 'SUV', 'MUV', 'Luxury', 'Tempo Traveller']
const FALLBACK_SETTINGS = {
  businessName: 'V4 Cab', phone: '+91 90000 00000', whatsapp: '919000000000', email: '',
  address: '', serviceArea: '', tagline: 'Your ride, one call away',
  heroTitle: 'Book a cab in one call',
  heroSubtitle: 'See available vehicles and clear per-km prices. Call or WhatsApp — no sign-up, no waiting.',
}

export default function Home() {
  const [settings, setSettings] = useState(FALLBACK_SETTINGS)
  const [vehicles, setVehicles] = useState(null)
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')
  const [type, setType] = useState('All')
  const [onlyAvailable, setOnlyAvailable] = useState(false)
  const [seats, setSeats] = useState(0)
  const [fuel, setFuel] = useState('All')
  const [acOnly, setAcOnly] = useState(false)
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
  // Fetch-on-mount: syncing with the API (external system) is the intended use of an effect here.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { load() }, [load])

  const filtered = useMemo(() => {
    if (!vehicles) return []
    let list = vehicles.filter((v) =>
      (type === 'All' || v.type === type) &&
      (!onlyAvailable || v.status === 'available') &&
      (seats === 0 || v.seats >= seats) &&
      (fuel === 'All' || v.fuel === fuel) &&
      (!acOnly || v.ac) &&
      (`${v.name} ${v.type} ${v.fuel}`.toLowerCase().includes(query.trim().toLowerCase())))
    if (sort === 'price-low') list = [...list].sort((a, b) => a.pricePerKm - b.pricePerKm)
    if (sort === 'price-high') list = [...list].sort((a, b) => b.pricePerKm - a.pricePerKm)
    if (sort === 'seats') list = [...list].sort((a, b) => b.seats - a.seats)
    return list
  }, [vehicles, type, onlyAvailable, seats, fuel, acOnly, query, sort])

  const availableCount = vehicles?.filter((v) => v.status === 'available').length ?? 0
  const scrollToVehicles = () => document.getElementById('vehicles')?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' })

  return (
    <div className="min-h-dvh pb-24 md:pb-0">
      {/* Sticky header */}
      <header className="glass sticky top-0 z-40 text-white shadow-lg shadow-black/10">
        <div className="mx-auto flex min-h-16 max-w-6xl items-center justify-between gap-3 px-4">
          <a href="#top" aria-label={`${settings.businessName} home`}><Logo dark /></a>
          <nav className="hidden items-center gap-6 font-semibold md:flex" aria-label="Main">
            <a className="hover:text-[#f5b301]" href="#vehicles">Vehicles</a>
            <a className="hover:text-[#f5b301]" href="#how">How it works</a>
            <a className="hover:text-[#f5b301]" href="#contact">Contact</a>
          </nav>
          <div className="flex items-center gap-2">
            <a href={telHref(settings.phone)} className="hidden min-h-12 items-center gap-2 rounded-full bg-[#f5b301] px-5 font-black text-neutral-900 transition active:scale-95 sm:inline-flex">
              <Phone className="h-5 w-5" /> {settings.phone}
            </a>
            <button className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-white/10 md:hidden"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen}
              onClick={() => setMenuOpen((o) => !o)}>
              <CrossfadeIcon show={menuOpen} a={<Menu className="h-6 w-6" />} b={<X className="h-6 w-6" />} />
            </button>
          </div>
        </div>
        <AnimatePresence>
          {menuOpen && (
            <motion.nav initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
              transition={softSpring} className="overflow-hidden md:hidden" aria-label="Mobile">
              <div className="space-y-1 px-4 pb-4 font-bold">
                {[['#vehicles', 'Vehicles & prices'], ['#how', 'How it works'], ['#contact', 'Contact']].map(([href, label]) => (
                  <a key={href} href={href} onClick={() => setMenuOpen(false)} className="flex min-h-12 items-center rounded-xl px-3 hover:bg-white/10">{label}</a>
                ))}
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
        <div className="checker h-2" aria-hidden="true" />
      </header>

      {/* Hero — reveal with masks, staged focus, one focal CTA */}
      <section id="top" className="relative overflow-hidden bg-neutral-950 text-white">
        <motion.div className="absolute inset-0"
          initial={reduce ? false : { clipPath: 'inset(0 0 100% 0)' }}
          animate={{ clipPath: 'inset(0 0 0% 0)' }} transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}>
          <img src="https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?w=1600&q=80&auto=format&fit=crop" alt=""
            className="h-full w-full object-cover opacity-45" />
          <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-950/40 to-transparent" />
        </motion.div>
        <div className="relative mx-auto max-w-6xl px-4 pb-14 pt-12 md:pb-20 md:pt-20">
          <motion.div initial="hidden" animate="show" variants={{ show: { transition: { staggerChildren: reduce ? 0 : 0.12 } } }}>
            {[
              <p key="tag" className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-sm font-bold text-[#f5b301] ring-1 ring-white/15">
                <Sparkles className="h-4 w-4" /> {settings.tagline}
              </p>,
              <h1 key="h" className="mt-5 max-w-2xl text-4xl font-black leading-[1.05] tracking-tight sm:text-5xl md:text-6xl">
                {settings.heroTitle}
              </h1>,
              <p key="sub" className="mt-4 max-w-xl text-lg text-neutral-200">{settings.heroSubtitle}</p>,
              <div key="cta" className="mt-7 flex flex-col gap-3 sm:flex-row">
                <motion.button whileTap={{ scale: 0.96 }} onClick={scrollToVehicles}
                  className="inline-flex min-h-14 items-center justify-center gap-2 rounded-full bg-[#f5b301] px-7 text-lg font-black text-neutral-900 shadow-xl shadow-[#f5b301]/25">
                  See available vehicles <ArrowRight className="h-5 w-5" />
                </motion.button>
                <a href={waHref(settings.whatsapp, `Hi ${settings.businessName}, I need a cab.`)} target="_blank" rel="noreferrer"
                  className="inline-flex min-h-14 items-center justify-center gap-2 rounded-full bg-white/10 px-7 text-lg font-black ring-1 ring-white/25 backdrop-blur transition active:scale-95">
                  <MessageCircle className="h-5 w-5 text-emerald-400" /> WhatsApp us
                </a>
              </div>,
              <p key="live" className="mt-6 inline-flex items-center gap-2 rounded-full bg-emerald-500/15 px-3.5 py-1.5 font-bold text-emerald-300 ring-1 ring-emerald-400/30" aria-live="polite">
                <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-emerald-400" />
                {vehicles === null && !error ? 'Checking availability…' : `${availableCount} vehicle${availableCount === 1 ? '' : 's'} available now`}
              </p>,
            ].map((el, i) => (
              <motion.div key={i} variants={{ hidden: { opacity: 0, y: reduce ? 0 : 22 }, show: { opacity: 1, y: 0, transition: softSpring } }}>{el}</motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* How it works — Hick's law: 3 simple steps */}
      <section id="how" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-10 md:py-14">
        <h2 className="text-2xl font-black tracking-tight md:text-3xl">How it works</h2>
        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          {[
            [Car, '1. Pick your vehicle', 'Check live availability and the per-km price.'],
            [Phone, '2. Call or WhatsApp', 'Tell us pickup, drop and time. That’s it.'],
            [CheckCircle2, '3. Ride relaxed', 'Driver reaches you. Pay the driver directly.'],
          ].map(([Icon, title, text], i) => (
            <motion.div key={title} initial={{ opacity: 0, y: reduce ? 0 : 24 }} whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }} transition={{ ...softSpring, delay: reduce ? 0 : i * 0.1 }}
              className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-black/5">
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#f5b301]/20 text-neutral-900">
                <Icon className="h-6 w-6" />
              </span>
              <h3 className="mt-3 text-lg font-black">{title}</h3>
              <p className="mt-1 text-neutral-600">{text}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Vehicles */}
      <section id="vehicles" className="mx-auto max-w-6xl scroll-mt-24 px-4 pb-12">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <h2 className="text-2xl font-black tracking-tight md:text-3xl">Vehicles &amp; prices</h2>
          {vehicles && <p className="font-semibold text-neutral-500" aria-live="polite">{filtered.length} of {vehicles.length} shown</p>}
        </div>

        {/* Filters: few choices first, more on demand */}
        <div className="sticky top-[72px] z-30 -mx-4 mt-4 bg-[#faf7f0]/92 px-4 py-3 backdrop-blur-md md:static md:mx-0 md:rounded-3xl md:bg-white md:p-4 md:shadow-sm md:ring-1 md:ring-black/5">
          <div className="flex gap-2">
            <label className="relative flex-1">
              <span className="sr-only">Search vehicles</span>
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-neutral-400" />
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search Swift, Innova…"
                className={`${inputCls} pl-11`} type="search" />
            </label>
            <button onClick={() => setMoreFilters((o) => !o)} aria-expanded={moreFilters}
              className="inline-flex min-h-12 items-center gap-1.5 rounded-xl bg-neutral-900 px-4 font-bold text-white active:scale-95 transition">
              <CrossfadeIcon show={moreFilters} a={<SlidersHorizontal className="h-5 w-5" />} b={<ChevronDown className="h-5 w-5" />} />
              <span className="hidden sm:inline">Filters</span>
            </button>
          </div>
          <div className="mt-3 flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" role="group" aria-label="Vehicle type">
            {TYPES.map((t) => (
              <button key={t} onClick={() => setType(t)} aria-pressed={type === t}
                className={`min-h-11 flex-none rounded-full px-4 font-bold transition active:scale-95 ${type === t ? 'bg-[#f5b301] text-neutral-900 shadow-md shadow-[#f5b301]/30' : 'bg-white text-neutral-700 ring-1 ring-neutral-200'}`}>
                {t}
              </button>
            ))}
            <button onClick={() => setOnlyAvailable((o) => !o)} aria-pressed={onlyAvailable}
              className={`inline-flex min-h-11 flex-none items-center gap-2 rounded-full px-4 font-bold transition active:scale-95 ${onlyAvailable ? 'bg-emerald-600 text-white' : 'bg-white text-neutral-700 ring-1 ring-neutral-200'}`}>
              <span className={`h-2.5 w-2.5 rounded-full ${onlyAvailable ? 'bg-white' : 'bg-emerald-500'}`} /> Available now
            </button>
          </div>
          <AnimatePresence initial={false}>
            {moreFilters && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                transition={softSpring} className="overflow-hidden">
                <div className="grid grid-cols-2 gap-3 pt-3 md:grid-cols-4">
                  <label><span className={labelCls}>Seats (min)</span>
                    <select className={inputCls} value={seats} onChange={(e) => setSeats(Number(e.target.value))}>
                      <option value={0}>Any</option><option value={4}>4+</option><option value={6}>6+</option><option value={7}>7+</option><option value={12}>12+</option>
                    </select></label>
                  <label><span className={labelCls}>Fuel</span>
                    <select className={inputCls} value={fuel} onChange={(e) => setFuel(e.target.value)}>
                      {['All', 'Petrol', 'Diesel', 'CNG', 'Electric', 'Hybrid'].map((f) => <option key={f}>{f}</option>)}
                    </select></label>
                  <label><span className={labelCls}>Sort by</span>
                    <select className={inputCls} value={sort} onChange={(e) => setSort(e.target.value)}>
                      <option value="recommended">Recommended</option>
                      <option value="price-low">Price / km: low → high</option>
                      <option value="price-high">Price / km: high → low</option>
                      <option value="seats">Most seats</option>
                    </select></label>
                  <label className="flex items-end pb-1">
                    <button onClick={() => setAcOnly((o) => !o)} aria-pressed={acOnly}
                      className={`inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl font-bold transition active:scale-95 ${acOnly ? 'bg-sky-600 text-white' : 'bg-white ring-1 ring-neutral-300'}`}>
                      <Snowflake className="h-5 w-5" /> AC only
                    </button></label>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="mt-5">
          {error ? <ErrorRetry message={error} onRetry={() => { setVehicles(null); setError(''); load() }} />
            : vehicles === null ? (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-label="Loading vehicles">
                {[1, 2, 3, 4, 5, 6].map((i) => <VehicleSkeleton key={i} />)}
              </div>
            ) : filtered.length === 0 ? (
              <div className="rounded-3xl bg-white p-8 text-center shadow-sm ring-1 ring-black/5">
                <Car className="mx-auto h-12 w-12 text-neutral-300" />
                <p className="mt-3 text-lg font-black">No vehicles match</p>
                <p className="mt-1 text-neutral-500">Try removing a filter — or call us, we’ll arrange something.</p>
                <a href={telHref(settings.phone)} className="mt-5 inline-flex min-h-12 items-center gap-2 rounded-full bg-[#f5b301] px-6 font-black text-neutral-900 active:scale-95 transition">
                  <Phone className="h-5 w-5" /> Call {settings.phone}
                </a>
              </div>
            ) : (
              <motion.div layout className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <AnimatePresence mode="popLayout">
                  {filtered.map((v, i) => (
                    <VehicleCard key={v.id} v={v} index={i} reduce={reduce} onOpen={() => setSelected(v)} />
                  ))}
                </AnimatePresence>
              </motion.div>
            )}
        </div>

        <div className="mt-6 flex gap-3 rounded-3xl bg-neutral-900 p-5 text-white">
          <ShieldCheck className="h-7 w-7 flex-none text-[#f5b301]" />
          <p className="text-sm leading-relaxed text-neutral-200">
            <strong className="text-white">Fare note:</strong> price is per km with a minimum km per day.
            Driver allowance (bata), toll, parking and permit are extra unless confirmed on call.
            Final fare is always confirmed before your trip — no surprises.
          </p>
        </div>
      </section>

      {/* Footer / contact */}
      <footer id="contact" className="scroll-mt-24 bg-neutral-950 text-white">
        <div className="checker h-2" aria-hidden="true" />
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 md:grid-cols-3">
          <div>
            <Logo dark />
            <p className="mt-3 text-neutral-400">{settings.tagline}. Local trips, airport drops, outstation and family tours.</p>
          </div>
          <div>
            <h3 className="font-black text-[#f5b301]">Contact</h3>
            <ul className="mt-3 space-y-2 text-neutral-300">
              <li><a className="inline-flex min-h-11 items-center gap-2 hover:text-white" href={telHref(settings.phone)}><Phone className="h-5 w-5" /> {settings.phone}</a></li>
              <li><a className="inline-flex min-h-11 items-center gap-2 hover:text-white" href={waHref(settings.whatsapp)} target="_blank" rel="noreferrer"><MessageCircle className="h-5 w-5 text-emerald-400" /> WhatsApp us</a></li>
              {settings.email && <li className="py-2">{settings.email}</li>}
            </ul>
          </div>
          <div>
            <h3 className="font-black text-[#f5b301]">Service area</h3>
            <p className="mt-3 flex gap-2 text-neutral-300"><MapPin className="h-5 w-5 flex-none" /> {settings.serviceArea || 'Call us to check your area.'}</p>
            {settings.address && <p className="mt-2 text-neutral-400">{settings.address}</p>}
          </div>
        </div>
        <p className="border-t border-white/10 py-4 text-center text-sm text-neutral-500">
          © {new Date().getFullYear()} {settings.businessName}. Prices shown are indicative; final fare confirmed on call.
        </p>
      </footer>

      {/* Mobile glass bottom bar — thumb zone (Fitts) */}
      <nav className="glass fixed inset-x-3 bottom-3 z-40 grid grid-cols-3 overflow-hidden rounded-3xl text-white shadow-2xl shadow-black/40 ring-1 ring-white/15 md:hidden"
        aria-label="Quick actions" style={{ marginBottom: 'env(safe-area-inset-bottom)' }}>
        <a href={telHref(settings.phone)} className="flex min-h-16 flex-col items-center justify-center gap-0.5 font-black text-[#f5b301] active:bg-white/10">
          <Phone className="h-6 w-6" /><span className="text-xs">Call now</span>
        </a>
        <a href={waHref(settings.whatsapp, `Hi ${settings.businessName}, I need a cab.`)} target="_blank" rel="noreferrer"
          className="flex min-h-16 flex-col items-center justify-center gap-0.5 font-black text-emerald-400 active:bg-white/10">
          <MessageCircle className="h-6 w-6" /><span className="text-xs">WhatsApp</span>
        </a>
        <button onClick={scrollToVehicles} className="flex min-h-16 flex-col items-center justify-center gap-0.5 font-black active:bg-white/10">
          <Car className="h-6 w-6" /><span className="text-xs">Vehicles</span>
        </button>
      </nav>

      {/* Expanded vehicle detail — same element expands (shared layout) */}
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
  const reduce = useReducedMotion()
  if (!v.imageUrl || failed) {
    return (
      <div className={`${className} flex items-center justify-center bg-gradient-to-br from-neutral-800 via-neutral-900 to-black`} aria-hidden="true">
        <Car className="h-16 w-16 text-[#f5b301]/80" />
      </div>
    )
  }
  return (
    <motion.img src={v.imageUrl} alt={v.name} loading="lazy" onError={() => setFailed(true)}
      className={`${className} object-cover`}
      initial={reduce ? false : { clipPath: 'inset(0 0 0 100%)', scale: 1.08 }}
      whileInView={{ clipPath: 'inset(0 0 0 0%)', scale: 1 }}
      viewport={{ once: true, margin: '-30px' }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }} />
  )
}

function Spec({ icon: Icon, children }) {
  return <span className="inline-flex items-center gap-1.5 rounded-full bg-neutral-100 px-2.5 py-1 text-[13px] font-semibold text-neutral-700"><Icon className="h-4 w-4" />{children}</span>
}

function VehicleCard({ v, index, reduce, onOpen }) {
  return (
    <motion.article layout layoutId={reduce ? undefined : `vehicle-${v.id}`}
      initial={{ opacity: 0, y: reduce ? 0 : 26 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96 }}
      transition={{ ...softSpring, delay: reduce ? 0 : Math.min(index, 6) * 0.06 }}
      className="overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-black/5">
      <button onClick={onOpen} className="block w-full text-left" aria-label={`View ${v.name} details and inquire`}>
        <span className="relative block">
          <VehicleImage v={v} className="h-44 w-full" />
          <span className="absolute left-3 top-3"><StatusBadge status={v.status} /></span>
          <span className="absolute bottom-3 right-3 rounded-full bg-neutral-950/85 px-3 py-1.5 font-black text-[#f5b301] backdrop-blur">
            {inr(v.pricePerKm)}/km
          </span>
        </span>
        <span className="block p-4">
          <span className="flex items-start justify-between gap-2">
            <span className="text-lg font-black leading-tight">{v.name}</span>
            <span className="flex-none rounded-full bg-[#f5b301]/20 px-2.5 py-1 text-xs font-black">{v.type}</span>
          </span>
          <span className="mt-3 flex flex-wrap gap-1.5">
            <Spec icon={Users}>{v.seats} seats</Spec>
            <Spec icon={Fuel}>{v.fuel}</Spec>
            <Spec icon={Cog}>{v.transmission}</Spec>
            {v.ac && <Spec icon={Snowflake}>AC</Spec>}
            <Spec icon={Luggage}>{v.luggage} bags</Spec>
          </span>
          {v.status !== 'available' && (v.availableFrom || v.statusNote) && (
            <span className="mt-3 flex items-center gap-1.5 text-sm font-semibold text-neutral-500">
              <Clock className="h-4 w-4" />
              {v.availableFrom ? `Available from ${fmtDateTime(v.availableFrom)}` : v.statusNote}
            </span>
          )}
          <span className="mt-4 flex min-h-12 items-center justify-center gap-2 rounded-full bg-neutral-900 font-black text-white">
            View &amp; inquire <ArrowRight className="h-5 w-5 text-[#f5b301]" />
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

  async function submit(e) {
    e.preventDefault()
    const errs = {}
    if (form.name.trim().length < 2) errs.name = 'Please enter your name'
    if (!/^[+]?[\d\s()-]{10,16}$/.test(form.phone.trim())) errs.phone = 'Enter a valid 10-digit phone number'
    setErrors(errs)
    if (Object.keys(errs).length) return
    setSubmitting(true)
    const waWindow = window.open('', '_blank') // opened now so browsers don't block it after the save
    const lines = [
      `Hi ${settings.businessName}, I want to book the ${v.name} (${inr(v.pricePerKm)}/km).`,
      `Name: ${form.name}`, `Phone: ${form.phone}`,
      form.pickup && `Pickup: ${form.pickup}`, form.drop && `Drop: ${form.drop}`,
      form.travelAt && `When: ${fmtDateTime(form.travelAt)}`,
      `Passengers: ${form.passengers}`, form.note && `Note: ${form.note}`,
    ].filter(Boolean).join('\n')
    try {
      await api.post('/api/inquiries', { ...form, vehicleId: v.id, vehicleName: v.name, passengers: Number(form.passengers) })
      setDone(true)
      toast.success('Inquiry sent! Opening WhatsApp…')
      if (waWindow) waWindow.location.href = waHref(settings.whatsapp, lines)
      else window.location.href = waHref(settings.whatsapp, lines)
      const { default: Swal } = await import('sweetalert2')
      await Swal.fire({
        icon: 'success', title: 'Inquiry sent!',
        text: 'We saved your details and opened WhatsApp. Just press send there — or call us directly.',
        confirmButtonText: 'Done', confirmButtonColor: '#111111',
      })
      onClose()
    } catch (err) {
      waWindow?.close()
      toast.error(err.message)
      import('sweetalert2').then(({ default: Swal }) => Swal.fire({ icon: 'error', title: 'Could not send', text: `${err.message} You can still call or WhatsApp us directly.`, confirmButtonColor: '#111111' }))
    } finally { setSubmitting(false) }
  }

  return (
    <motion.div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-label={`${v.name} details`}>
      <motion.button aria-label="Close" onClick={onClose} className="absolute inset-0 bg-neutral-950/60 backdrop-blur-sm"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
      <motion.div layoutId={reduce ? undefined : `vehicle-${v.id}`}
        drag={reduce ? false : 'y'} dragConstraints={{ top: 0, bottom: 0 }} dragElastic={0.25}
        onDragEnd={(_, info) => { if (info.offset.y > 110) onClose() }}
        initial={reduce ? { opacity: 0 } : { y: 60, opacity: 0.6 }}
        animate={{ y: 0, opacity: 1 }} exit={reduce ? { opacity: 0 } : { y: 80, opacity: 0 }}
        transition={spring}
        className="relative max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-t-[2rem] bg-white shadow-2xl sm:rounded-[2rem]">
        <div className="relative">
          <VehicleImage v={v} className="h-52 w-full sm:h-60" />
          <button ref={closeRef} onClick={onClose} aria-label="Close details"
            className="absolute right-3 top-3 inline-flex h-12 w-12 items-center justify-center rounded-full bg-neutral-950/70 text-white backdrop-blur active:scale-90 transition">
            <X className="h-6 w-6" />
          </button>
          <span className="absolute left-3 top-3"><StatusBadge status={v.status} pulse /></span>
        </div>
        <div className="p-5 pb-28 sm:pb-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="text-2xl font-black leading-tight">{v.name}</h3>
              <p className="font-semibold text-neutral-500">{v.type}{v.features ? ` • ${v.features}` : ''}</p>
            </div>
            <p className="flex-none text-right">
              <span className="block text-2xl font-black text-neutral-900">{inr(v.pricePerKm)}<span className="text-sm font-bold text-neutral-500">/km</span></span>
              {v.minKm > 0 && <span className="text-sm font-semibold text-neutral-500">min {v.minKm} km/day</span>}
            </p>
          </div>
          <div className="mt-4 flex flex-wrap gap-1.5">
            <Spec icon={Users}>{v.seats} seats</Spec><Spec icon={Fuel}>{v.fuel}</Spec>
            <Spec icon={Cog}>{v.transmission}</Spec>{v.ac && <Spec icon={Snowflake}>AC</Spec>}
            <Spec icon={Luggage}>{v.luggage} bags</Spec>
          </div>
          <ul className="mt-4 space-y-1.5 rounded-2xl bg-[#faf7f0] p-4 text-sm font-medium text-neutral-700">
            {v.minKm > 0 && <li className="flex gap-2"><IndianRupee className="h-4 w-4 flex-none" /> Minimum {v.minKm} km per day ({inr(v.pricePerKm * v.minKm)} + driver allowance)</li>}
            {v.driverAllowance > 0 && <li className="flex gap-2"><IndianRupee className="h-4 w-4 flex-none" /> Driver allowance {inr(v.driverAllowance)}/day</li>}
            {v.extraHourRate > 0 && <li className="flex gap-2"><Clock className="h-4 w-4 flex-none" /> Extra hour {inr(v.extraHourRate)}</li>}
            {v.status !== 'available' && <li className="flex gap-2 font-bold text-neutral-900"><Clock className="h-4 w-4 flex-none" />
              {v.availableFrom ? `Available from ${fmtDateTime(v.availableFrom)}` : 'Currently unavailable'} — inquire anyway, we may arrange another vehicle.</li>}
          </ul>

          <form onSubmit={submit} className="mt-5" noValidate>
            <h4 className="text-lg font-black">Inquire for this vehicle</h4>
            <p className="text-sm text-neutral-500">Short form — then WhatsApp opens with your details ready.</p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div><label className={labelCls} htmlFor="inq-name">Your name *</label>
                <input id="inq-name" className={inputCls} value={form.name} onChange={set('name')} autoComplete="name" placeholder="e.g. Arun Kumar" />
                <FieldError>{errors.name}</FieldError></div>
              <div><label className={labelCls} htmlFor="inq-phone">Phone / WhatsApp *</label>
                <input id="inq-phone" className={inputCls} value={form.phone} onChange={set('phone')} autoComplete="tel" inputMode="tel" placeholder="98765 43210" />
                <FieldError>{errors.phone}</FieldError></div>
              <div><label className={labelCls} htmlFor="inq-pickup">Pickup place</label>
                <input id="inq-pickup" className={inputCls} value={form.pickup} onChange={set('pickup')} placeholder="e.g. Calicut Railway Station" /></div>
              <div><label className={labelCls} htmlFor="inq-drop">Drop place</label>
                <input id="inq-drop" className={inputCls} value={form.drop} onChange={set('drop')} placeholder="e.g. Wayanad" /></div>
              <div><label className={labelCls} htmlFor="inq-when">Date &amp; time</label>
                <input id="inq-when" type="datetime-local" className={inputCls} value={form.travelAt} onChange={set('travelAt')} /></div>
              <div><label className={labelCls} htmlFor="inq-pax">Passengers</label>
                <input id="inq-pax" type="number" min="1" max="60" className={inputCls} value={form.passengers} onChange={set('passengers')} /></div>
              <div className="sm:col-span-2"><label className={labelCls} htmlFor="inq-note">Note (optional)</label>
                <textarea id="inq-note" rows="2" className={inputCls} value={form.note} onChange={set('note')} placeholder="Anything we should know?" /></div>
            </div>
            {/* Sticky inquiry CTA inside sheet (thumb-reachable) */}
            <div className="glass-light fixed inset-x-0 bottom-0 z-10 flex gap-2 border-t border-black/10 p-3 sm:static sm:mt-4 sm:border-0 sm:bg-transparent sm:p-0 sm:backdrop-blur-none"
              style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}>
              <a href={telHref(settings.phone)} aria-label={`Call ${settings.businessName}`}
                className="inline-flex min-h-14 w-14 flex-none items-center justify-center rounded-full bg-neutral-900 text-[#f5b301] active:scale-95 transition">
                <Phone className="h-6 w-6" />
              </a>
              <motion.button type="submit" disabled={submitting} whileTap={{ scale: 0.97 }}
                className={`inline-flex min-h-14 flex-1 items-center justify-center gap-2 rounded-full bg-[#f5b301] text-lg font-black text-neutral-900 shadow-lg shadow-[#f5b301]/30 disabled:opacity-70 ${done ? 'pulse-once' : ''}`}>
                {done ? <span className="success-pop inline-flex"><CheckCircle2 className="h-6 w-6" /></span>
                  : submitting ? <Spinner label="Sending…" />
                  : <><MessageCircle className="h-6 w-6" /> Inquire on WhatsApp</>}
              </motion.button>
            </div>
          </form>
        </div>
      </motion.div>
    </motion.div>
  )
}
