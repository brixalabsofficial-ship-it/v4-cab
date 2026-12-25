import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowRight, ChevronDown, Cog, Fuel, Gauge, Luggage, MessageCircle, Phone, Snowflake, Users,
} from 'lucide-react'
import { api, inr, telHref, waHref, fmtDateTime } from '../../api.js'
import { StatusBadge } from '../../components/ui.jsx'

export const FALLBACK_SETTINGS = {
  businessName: 'V4 Cab', phone: '+91 90000 00000', whatsapp: '919000000000', email: '',
  address: '', serviceArea: 'Calicut International Airport & Calicut city',
  tagline: 'Self-drive rental cars, delivered to you',
  heroTitle: 'Your rental car, delivered to you.',
  heroSubtitle: 'Landing at Calicut Airport? We bring the car to you, hand over the key, and you drive. Per-day prices, no sign-up.',
}

const IMG = (id) => `https://images.unsplash.com/${id}?w=800&q=70&auto=format&fit=crop`
// Shown only if the API is unreachable after retries, so customers never see an empty fleet.
export const FALLBACK_VEHICLES = [
  { id: 'demo-1', name: 'Maruti Swift', type: 'Hatchback', seats: 5, fuel: 'Petrol', transmission: 'Manual', ac: 1, luggage: 2, imageUrl: IMG('photo-1549317661-bd32c8ce0db2'), pricePerDay: 1500, kmPerDay: 200, deposit: 5000, extraKmRate: 10, features: 'AC, Music system, Fastag', status: 'available', statusNote: '' },
  { id: 'demo-2', name: 'Maruti Swift Dzire', type: 'Sedan', seats: 5, fuel: 'Diesel', transmission: 'Manual', ac: 1, luggage: 3, imageUrl: IMG('photo-1552519507-da3b142c6e3d'), pricePerDay: 1800, kmPerDay: 200, deposit: 5000, extraKmRate: 10, features: 'AC, Extra legroom, Fastag', status: 'available', statusNote: '' },
  { id: 'demo-3', name: 'Hyundai Aura', type: 'Sedan', seats: 5, fuel: 'CNG', transmission: 'Manual', ac: 1, luggage: 3, imageUrl: IMG('photo-1494976388531-d1058494cdd8'), pricePerDay: 1600, kmPerDay: 200, deposit: 5000, extraKmRate: 10, features: 'AC, Budget friendly', status: 'on_trip', statusNote: 'Rented till tomorrow' },
  { id: 'demo-4', name: 'Maruti Ertiga', type: 'MUV', seats: 7, fuel: 'Petrol', transmission: 'Manual', ac: 1, luggage: 4, imageUrl: IMG('photo-1568605117036-5fe5e7bab0b7'), pricePerDay: 2500, kmPerDay: 250, deposit: 8000, extraKmRate: 12, features: 'AC, 7 seats, Family trips', status: 'available', statusNote: '' },
  { id: 'demo-5', name: 'Toyota Innova Crysta', type: 'SUV', seats: 7, fuel: 'Diesel', transmission: 'Automatic', ac: 1, luggage: 5, imageUrl: IMG('photo-1533473359331-0135ef1b58bf'), pricePerDay: 4500, kmPerDay: 250, deposit: 15000, extraKmRate: 18, features: 'AC, Captain seats, Premium', status: 'booked', statusNote: 'Booked for two days' },
  { id: 'demo-6', name: 'Mahindra Thar', type: 'SUV', seats: 4, fuel: 'Diesel', transmission: 'Manual', ac: 1, luggage: 2, imageUrl: IMG('photo-1464219789935-c2d9d9aba644'), pricePerDay: 3000, kmPerDay: 250, deposit: 10000, extraKmRate: 15, features: 'AC, 4x4, Weekend drives', status: 'available', statusNote: '' },
]

export function usePageTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} — V4 Cab` : 'V4 Cab — Self-Drive Rental Cars in Calicut'
  }, [title])
}

export const waText = (s, extra = '') => `Hi ${s.businessName}, I need a rental car.${extra}`

export const AREAS = [
  'Calicut International Airport (CCJ)', 'Calicut city & Mavoor Road', 'Kozhikode railway station',
  'Beach Road & SM Street', 'Medical College & Kovoor', 'Feroke & Ramanattukara',
  'Kakkanchery & Calicut University', 'Hotels and homes across the city',
]

export const FAQS = [
  ['Do I need to pay anything to book?',
   'No. Call or WhatsApp to reserve your car. You pay the rent and the refundable deposit only when the car is handed over to you.'],
  ['Can you deliver to Calicut Airport?',
   'Yes, that is what we do most. Share your flight number and landing time when you book, and we will be waiting outside arrivals with the car when you come out — any time of day or night.'],
  ['What documents do I need?',
   'A valid driving licence (Indian, or an international driving permit with your home licence) and one government ID proof such as Aadhaar or passport. The person driving must be the person named on the licence, and you should carry the originals while driving.'],
  ['How does the deposit work?',
   'Each car has a refundable security deposit, shown on its page. You pay it at handover and it is returned to you when the car comes back in the same condition it went out. Any agreed charges, such as extra kilometres, are settled from it and the balance returned.'],
  ['What if I drive more than the included km?',
   'No problem. Every day includes a set number of kilometres (shown on the car, usually 200–250 km). Kilometres beyond that are charged at the small per-km rate listed on the car page, so you always know the rate before you start.'],
  ['Can I keep the car longer than planned?',
   'Yes. Call us before your return time and we will extend the rental at the same per-day rate, as long as the car is not promised to the next customer. Please do not simply keep it without telling us.'],
  ['Who pays for fuel, tolls and parking?',
   'You do, just like your own car. We note the fuel level together at handover and again at return, and Fastag tolls during your rental are settled at return.'],
  ['What if I return the car late?',
   'Tell us as early as you can. A short delay is usually fine; longer delays are charged pro-rata or as an extra day depending on how late it is, and we will confirm the amount on the call.'],
  ['Can I cancel or change my booking?',
   'Yes. Since no advance is taken, just call or WhatsApp us as early as possible so we can release the car for someone else. Changing the date or car is fine subject to availability.'],
  ['Is the car insured?',
   'Cars are handed over with valid insurance and registration papers in the vehicle. In case of any accident or damage, call us immediately and do not move the car until we guide you on the next steps.'],
]

const SiteCtx = createContext(null)
export const useSite = () => useContext(SiteCtx)

export function SiteProvider({ children }) {
  const [settings, setSettings] = useState(FALLBACK_SETTINGS)
  const [vehicles, setVehicles] = useState(null)
  const [error, setError] = useState('')

  const reload = useCallback(async () => {
    // Free-tier API can cold-start slowly: retry with backoff, keep loading meanwhile.
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const [v, s] = await Promise.all([api.get('/api/vehicles'), api.get('/api/settings')])
        if (!v.vehicles?.length) throw new Error('empty')
        setError(''); setVehicles(v.vehicles)
        if (s.settings) setSettings({ ...FALLBACK_SETTINGS, ...s.settings })
        return
      } catch {
        if (attempt < 2) await new Promise((r) => setTimeout(r, attempt === 0 ? 2000 : 5000))
      }
    }
    setError(''); setVehicles((cur) => cur?.length ? cur : FALLBACK_VEHICLES)
  }, [])
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { reload() }, [reload])

  return <SiteCtx.Provider value={{ settings, vehicles, error, reload }}>{children}</SiteCtx.Provider>
}

export function Reveal({ children, delay = 0, className = '' }) {
  return (
    <motion.div className={className}
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.45, delay, ease: 'easeOut' }}>
      {children}
    </motion.div>
  )
}

export function Eyebrow({ children, light = false }) {
  return <span className={`eyebrow ${light ? 'eyebrow-light' : ''}`}>{children}</span>
}

export function SectionHead({ eyebrow, title, text, action }) {
  return (
    <Reveal className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
      <div className="max-w-2xl">
        {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
        <h2 className="h2 mt-2">{title}</h2>
        {text && <p className="body-text mt-2">{text}</p>}
      </div>
      {action}
    </Reveal>
  )
}

export function SpecItems({ v, className = '' }) {
  const items = [
    { icon: Users, label: `${v.seats} seats` },
    { icon: Fuel, label: v.fuel },
    { icon: Cog, label: v.transmission },
    v.ac ? { icon: Snowflake, label: 'AC' } : null,
    v.luggage ? { icon: Luggage, label: `${v.luggage} bags` } : null,
    { icon: Gauge, label: `${v.kmPerDay} km/day` },
  ].filter(Boolean)
  return (
    <ul className={`grid grid-cols-3 gap-x-3 gap-y-2 ${className}`}>
      {items.map((it) => (
        <li key={it.label} className="flex items-center gap-1.5 text-[13px] text-neutral-600">
          <it.icon className="h-3.5 w-3.5 flex-none text-[#9a7a3f]" strokeWidth={1.8} />
          <span className="truncate">{it.label}</span>
        </li>
      ))}
    </ul>
  )
}

export function CarCard({ v, index = 0 }) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-30px' }}
      transition={{ duration: 0.4, delay: (index % 3) * 0.06, ease: 'easeOut' }}
      className="flex flex-col border border-neutral-200 bg-white">
      <Link to={`/cars/${v.id}`} className="relative block overflow-hidden bg-cream" aria-label={`View ${v.name}`}>
        {v.imageUrl
          ? <img src={v.imageUrl} alt={`${v.name} ${v.type} rental car in Calicut`} loading="lazy" decoding="async"
              className="aspect-[16/10] w-full object-cover" />
          : <div className="flex aspect-[16/10] w-full items-center justify-center text-sm font-semibold tracking-wide text-taupe">V4 Cab</div>}
        <span className="absolute left-2.5 top-2.5"><StatusBadge status={v.status} /></span>
      </Link>
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="text-[17px] font-semibold leading-snug text-ink">
            <Link to={`/cars/${v.id}`} className="hover:underline hover:decoration-[#c6a15b] hover:underline-offset-4">{v.name}</Link>
          </h3>
          <span className="meta flex-none">{v.type}</span>
        </div>
        {v.status !== 'available' && (v.statusNote || v.availableFrom) && (
          <p className="meta mt-1 font-medium text-[#9a7a3f]">
            {v.statusNote || `Free from ${fmtDateTime(v.availableFrom)}`} — book ahead
          </p>
        )}
        <SpecItems v={v} className="mt-3 border-t border-neutral-100 pt-3" />
        {v.features && <p className="meta mt-2.5 line-clamp-1">{v.features}</p>}
        <div className="mt-auto pt-4">
          <div className="flex items-end justify-between gap-3 border-t border-neutral-100 pt-3">
            <p className="num text-lg font-bold leading-none text-ink">
              {inr(v.pricePerDay)}<span className="text-[13px] font-medium text-neutral-500"> /day</span>
            </p>
            <p className="meta num text-right">Deposit {inr(v.deposit)}<br />Extra km {inr(v.extraKmRate)}/km</p>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <Link to={`/cars/${v.id}`} className="btn btn-outline btn-sm">Details</Link>
            <Link to={`/cars/${v.id}#book`} className="btn btn-dark btn-sm">Book this car</Link>
          </div>
        </div>
      </div>
    </motion.article>
  )
}

export function FaqList({ items, initialOpen = 0 }) {
  const [open, setOpen] = useState(initialOpen)
  return (
    <div className="border-t border-neutral-200">
      {items.map(([q, a], i) => (
        <div key={q} className="border-b border-neutral-200">
          <button type="button" id={`faq-btn-${i}`} aria-controls={`faq-panel-${i}`}
            onClick={() => setOpen(open === i ? -1 : i)} aria-expanded={open === i}
            className="flex min-h-12 w-full items-center justify-between gap-4 py-3 text-left">
            <span className="text-[15px] font-semibold text-ink">{q}</span>
            <ChevronDown className={`h-4 w-4 flex-none text-[#9a7a3f] transition-transform duration-200 ${open === i ? 'rotate-180' : ''}`} />
          </button>
          <AnimatePresence initial={false}>
            {open === i && (
              <motion.div id={`faq-panel-${i}`} role="region" aria-labelledby={`faq-btn-${i}`}
                initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25, ease: 'easeOut' }}
                className="overflow-hidden">
                <p className="body-text max-w-3xl pb-4 pr-6">{a}</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      ))}
    </div>
  )
}

export function CountUp({ value, format = (n) => Math.round(n), duration = 800 }) {
  const [display, setDisplay] = useState(0)
  const ref = useRef(null)
  const started = useRef(false)

  useEffect(() => {
    if (value == null || Number.isNaN(Number(value))) return
    const target = Number(value)
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      setDisplay(target)
      return
    }
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') {
      setDisplay(target)
      return
    }
    const run = () => {
      if (started.current) return
      started.current = true
      const start = performance.now()
      const tick = (now) => {
        const t = Math.min(1, (now - start) / duration)
        const eased = 1 - Math.pow(1 - t, 3)
        setDisplay(target * eased)
        if (t < 1) requestAnimationFrame(tick)
        else setDisplay(target)
      }
      requestAnimationFrame(tick)
    }
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        run()
        io.disconnect()
      }
    }, { threshold: 0.1 })
    io.observe(el)
    return () => io.disconnect()
  }, [value, duration])

  return <span ref={ref}>{format(display)}</span>
}

export function CtaBand() {
  const { settings } = useSite()
  return (
    <section className="bg-ink text-white">
      <div className="container-x flex flex-col gap-5 py-10 md:flex-row md:items-center md:justify-between">
        <div className="max-w-xl">
          <h2 className="text-xl font-bold leading-snug">Need a car today?</h2>
          <p className="mt-1.5 text-sm leading-relaxed text-neutral-300">
            Call or WhatsApp and we will deliver it to you — {settings.serviceArea}.
            No advance payment, final price confirmed on the call.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <a href={telHref(settings.phone)} className="btn btn-light">
            <Phone className="h-4 w-4" /> {settings.phone}
          </a>
          <a href={waHref(settings.whatsapp, waText(settings))} target="_blank" rel="noreferrer" className="btn btn-whatsapp">
            <MessageCircle className="h-4 w-4" /> WhatsApp
          </a>
          <Link to="/cars" className="btn btn-outline-light">
            See cars <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  )
}
