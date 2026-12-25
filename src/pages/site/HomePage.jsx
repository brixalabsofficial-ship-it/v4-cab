import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, BadgeIndianRupee, Clock, MessageCircle, Phone, Plane, Sparkles } from 'lucide-react'
import { inr, telHref, waHref } from '../../api.js'
import { VehicleSkeleton } from '../../components/ui.jsx'
import { CarCard, Reveal, usePageTitle, useSite, waText } from './shared.jsx'

const FEATURES = [
  { icon: Plane, title: 'Airport delivery', text: 'Waiting when you land.' },
  { icon: Sparkles, title: 'Clean cars', text: 'Serviced and checked.' },
  { icon: Clock, title: '24/7 support', text: 'One call, any hour.' },
  { icon: BadgeIndianRupee, title: 'Best prices', text: 'Clear per-day rates.' },
]

const GALLERY = [
  ['/images/airport-delivery.webp', 'Rental car delivered at Calicut Airport'],
  ['/images/key-handover.webp', 'Key handed over to the customer'],
  ['/images/fleet-lineup.webp', 'V4 Cab cars lined up and ready'],
  ['/images/self-drive.webp', 'Driving the Kerala coast at dusk'],
]

export default function HomePage() {
  usePageTitle('')
  const { settings, vehicles } = useSite()
  const reduce = useReducedMotion()
  const sorted = vehicles
    ? [...vehicles].sort((a, b) =>
        (a.status === 'available' ? 0 : 1) - (b.status === 'available' ? 0 : 1) ||
        a.pricePerDay - b.pricePerDay)
    : null
  const cars = sorted?.slice(0, 6)
  const tiers = vehicles ? [...vehicles].sort((a, b) => a.pricePerDay - b.pricePerDay).slice(0, 3) : null
  const fromPrice = tiers?.[0]?.pricePerDay

  return (
    <>
      {/* Dark hero */}
      <section className="relative flex min-h-[calc(100svh-4rem)] items-end overflow-hidden bg-ink text-white">
        <motion.img
          src="/images/airport-delivery.webp"
          alt="Premium rental car delivered at Calicut International Airport at sunset"
          fetchPriority="high" decoding="async"
          initial={reduce ? false : { scale: 1.06 }}
          animate={{ scale: 1 }}
          transition={{ duration: 2.4, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0 h-full w-full object-cover object-[38%_center]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-black/10" aria-hidden="true" />
        <div className="container-x relative pb-16 pt-40 md:pb-24">
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}>
            <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#d8ba82]">
              V4 Car Rentals — Calicut
            </p>
            <h1 className="display mt-4 max-w-2xl text-[42px] md:text-[64px]">
              Your car, delivered.
            </h1>
            <p className="mt-4 max-w-md text-base leading-relaxed text-neutral-200 md:text-lg">
              Airport, home or hotel — we hand over the key, and you drive.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/cars" className="btn btn-light">
                See cars <ArrowRight className="h-4 w-4" />
              </Link>
              <a href={waHref(settings.whatsapp, waText(settings))} target="_blank" rel="noreferrer" className="btn btn-whatsapp">
                <MessageCircle className="h-4 w-4" /> WhatsApp
              </a>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Light — exclusive cars */}
      <section className="container-x py-20 md:py-28">
        <Reveal className="text-center">
          <p className="eyebrow justify-center">Our fleet</p>
          <h2 className="h2 mt-3">Exclusive cars</h2>
          <p className="mt-3 text-sm text-neutral-500">
            {fromPrice ? <>from <span className="num font-semibold text-ink">{inr(fromPrice)} / day</span></> : 'Per-day prices'}
          </p>
        </Reveal>
        {!cars ? (
          <div className="mt-14 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true">
            {[0, 1, 2].map((i) => <VehicleSkeleton key={i} />)}
          </div>
        ) : (
          <div className="mt-14 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {cars.map((v, i) => <CarCard key={v.id} v={v} index={i} />)}
          </div>
        )}
        <Reveal className="mt-14 text-center">
          <Link to="/cars" className="text-link inline-flex min-h-11 items-center gap-2 text-[15px]">
            View all cars <ArrowRight className="h-4 w-4" />
          </Link>
        </Reveal>
      </section>

      {/* Split — luxury transport */}
      <section className="bg-cream/60">
        <div className="container-x grid items-center gap-10 py-20 md:py-28 lg:grid-cols-2 lg:gap-16">
          <Reveal className="overflow-hidden bg-cream">
            <img
              src="/images/key-handover.webp"
              alt="Car key being handed over to the customer"
              loading="lazy" decoding="async"
              className="aspect-[4/3] w-full object-cover"
            />
          </Reveal>
          <Reveal delay={0.08}>
            <p className="eyebrow">Luxury transport</p>
            <h2 className="h2 mt-3">We deliver.<br />You drive.</h2>
            <ol className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-2 text-[15px] font-medium text-neutral-700">
              <li>1 · Call</li>
              <li aria-hidden="true" className="text-[#c6a15b]">→</li>
              <li>2 · We deliver</li>
              <li aria-hidden="true" className="text-[#c6a15b]">→</li>
              <li>3 · You drive</li>
            </ol>
            <Link to="/how-it-works" className="text-link mt-6 inline-flex min-h-11 items-center gap-2 text-[15px]">
              How it works <ArrowRight className="h-4 w-4" />
            </Link>
          </Reveal>
        </div>
      </section>

      {/* Feature row */}
      <section className="container-x py-16 md:py-20">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-4">
          {FEATURES.map((f, i) => (
            <Reveal key={f.title} delay={i * 0.06} className="text-center">
              <f.icon className="mx-auto h-7 w-7 text-[#9a7a3f]" strokeWidth={1.4} aria-hidden="true" />
              <h3 className="mt-3 text-[15px] font-semibold text-ink">{f.title}</h3>
              <p className="mt-1 text-sm text-neutral-500">{f.text}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Dark — pricing tiers from real cars */}
      <section className="bg-ink text-white">
        <div className="container-x py-20 md:py-28">
          <Reveal className="text-center">
            <p className="eyebrow eyebrow-light justify-center">Pricing</p>
            <h2 className="h2 mt-3 text-white">Simple per-day rates</h2>
          </Reveal>
          {!tiers ? (
            <div className="mt-14 grid gap-6 md:grid-cols-3" aria-busy="true">
              {[0, 1, 2].map((i) => <div key={i} className="skeleton-dark h-56 w-full" />)}
            </div>
          ) : (
            <div className="mt-14 grid gap-6 md:grid-cols-3">
              {tiers.map((v, i) => (
                <Reveal key={v.id} delay={i * 0.07}>
                  <Link to={`/cars/${v.id}`}
                    className={`block border p-8 text-center transition hover:border-[#c6a15b] ${i === 1 ? 'border-[#c6a15b] bg-white/[0.04]' : 'border-white/15'}`}>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#d8ba82]">{v.type}</p>
                    <p className="display mt-3 text-2xl">{v.name}</p>
                    <p className="num mt-5 text-4xl font-semibold">
                      {inr(v.pricePerDay)}<span className="text-sm font-normal text-neutral-400"> /day</span>
                    </p>
                    <p className="mt-3 text-sm text-neutral-400">
                      {v.kmPerDay} km/day · deposit {inr(v.deposit)}
                    </p>
                    <span className="mt-6 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-white underline decoration-[#c6a15b] underline-offset-4">
                      Book this car <ArrowRight className="h-4 w-4" />
                    </span>
                  </Link>
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Gallery strip */}
      <section aria-label="Gallery" className="grid grid-cols-2 lg:grid-cols-4">
        {GALLERY.map(([src, alt]) => (
          <div key={src} className="group overflow-hidden bg-cream">
            <img src={src} alt={alt} loading="lazy" decoding="async"
              className="aspect-[4/3] w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]" />
          </div>
        ))}
      </section>

      {/* Dark closing */}
      <section className="relative flex min-h-[70svh] items-end overflow-hidden bg-ink text-white">
        <img
          src="/images/self-drive.webp"
          alt="Driving a rental car along the Kerala coast at dusk"
          loading="lazy" decoding="async"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" aria-hidden="true" />
        <div className="container-x relative pb-16 pt-40 md:pb-24">
          <Reveal>
            <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#d8ba82]">Calicut Airport · 24/7</p>
            <h2 className="display mt-4 max-w-xl text-[36px] md:text-[52px]">Landing in Calicut?</h2>
            <p className="mt-3 max-w-md text-neutral-200">Tell us your flight. Your car will be waiting.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href={telHref(settings.phone)} className="btn btn-light">
                <Phone className="h-4 w-4" /> {settings.phone}
              </a>
              <a href={waHref(settings.whatsapp, waText(settings))} target="_blank" rel="noreferrer" className="btn btn-whatsapp">
                <MessageCircle className="h-4 w-4" /> WhatsApp
              </a>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  )
}
