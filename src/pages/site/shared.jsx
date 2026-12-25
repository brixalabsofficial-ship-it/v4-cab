import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronDown } from 'lucide-react'
import { api, inr, STATUS, fmtDateTime } from '../../api.js'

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

export const FAQS = [
  ['Can you deliver to Calicut Airport?', 'Yes. Share your flight number and landing time — we wait outside arrivals with the car, day or night.'],
  ['What do I need at handover?', 'A valid driving licence, one ID proof, and the refundable deposit for your car.'],
  ['Do I pay anything to book?', 'No advance. Rent and deposit are paid only when the car is handed over.'],
  ['What if I drive extra kilometres?', 'Each day includes 200–250 km. Extra km are charged at the small rate shown on the car page.'],
  ['Can I keep the car longer?', 'Yes — call before your return time and extend at the same per-day rate, subject to the next booking.'],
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
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] }}>
      {children}
    </motion.div>
  )
}

export function Eyebrow({ children, light = false }) {
  return <span className={`eyebrow ${light ? 'eyebrow-light' : ''}`}>{children}</span>
}

export const specLine = (v) => `${v.seats} seats · ${v.fuel} · ${v.transmission}`

export function StatusDot({ v, light = false }) {
  const s = STATUS[v.status] || STATUS.available
  const note = v.status !== 'available' && (v.statusNote || (v.availableFrom && `Free from ${fmtDateTime(v.availableFrom)}`))
  return (
    <span className={`inline-flex items-center gap-1.5 text-[13px] font-medium ${light ? 'text-white' : 'text-neutral-500'}`}>
      <span className={`h-1.5 w-1.5 flex-none ${s.dot}`} aria-hidden="true" />
      {s.label}{note ? ` — ${note}` : ''}
    </span>
  )
}

export function CarCard({ v, index = 0 }) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-30px' }}
      transition={{ duration: 0.55, delay: (index % 3) * 0.07, ease: [0.22, 1, 0.36, 1] }}>
      <Link to={`/cars/${v.id}`} className="group block" aria-label={`${v.name}, ${inr(v.pricePerDay)} per day`}>
        <span className="block overflow-hidden bg-cream">
          {v.imageUrl
            ? <img src={v.imageUrl} alt={`${v.name} rental car in Calicut`} loading="lazy" decoding="async"
                className="aspect-[4/3] w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]" />
            : <span className="flex aspect-[4/3] w-full items-center justify-center text-sm font-semibold text-taupe">V4 Cab</span>}
        </span>
        <span className="mt-4 flex items-baseline justify-between gap-3">
          <span className="text-lg font-semibold leading-snug text-ink">{v.name}</span>
          <span className="num flex-none text-lg font-semibold text-ink">
            {inr(v.pricePerDay)}<span className="text-sm font-normal text-neutral-500"> /day</span>
          </span>
        </span>
        <span className="mt-1 flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
          <span className="text-sm text-neutral-500">{specLine(v)}</span>
          <StatusDot v={v} />
        </span>
      </Link>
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
            className="flex min-h-12 w-full items-center justify-between gap-4 py-4 text-left">
            <span className="text-base font-medium text-ink">{q}</span>
            <ChevronDown className={`h-4 w-4 flex-none text-[#9a7a3f] transition-transform duration-200 ${open === i ? 'rotate-180' : ''}`} />
          </button>
          <AnimatePresence initial={false}>
            {open === i && (
              <motion.div id={`faq-panel-${i}`} role="region" aria-labelledby={`faq-btn-${i}`}
                initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25, ease: 'easeOut' }}
                className="overflow-hidden">
                <p className="body-text max-w-2xl pb-5">{a}</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      ))}
    </div>
  )
}
