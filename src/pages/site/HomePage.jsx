import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowRight, BadgeCheck, CalendarDays, ChevronLeft, ChevronRight, Clock, IdCard, KeyRound, MapPin,
  MessageCircle, Phone, Plane, ShieldCheck, Wallet,
} from 'lucide-react'
import { inr, telHref, waHref } from '../../api.js'
import { ErrorRetry, VehicleSkeleton } from '../../components/ui.jsx'
import {
  AREAS, CarCard, CountUp, Eyebrow, FAQS, FaqList, Reveal, SectionHead, useSite, waText, usePageTitle,
} from './shared.jsx'

const HERO_SLIDES = [
  {
    src: '/images/airport-delivery.webp',
    alt: 'Rental car delivered at Calicut International Airport',
    caption: 'Delivery at Calicut International Airport, your home or hotel — wherever you need the car.',
  },
  {
    src: '/images/fleet-lineup.webp',
    alt: 'V4 Cab self-drive fleet lineup in Calicut',
    caption: 'Clean, checked cars — from compact hatchbacks to 7-seater SUVs.',
  },
  {
    src: '/images/key-handover.webp',
    alt: 'Direct key handover at arrivals or doorstep',
    caption: 'Direct key handover at arrivals or your doorstep — no counter, no queue.',
  },
  {
    src: '/images/self-drive.webp',
    alt: 'Self-drive rental car on the road in Kerala',
    caption: 'Self-drive freedom across Calicut, Wayanad, and beyond.',
  },
]

function HeroSlider() {
  const [idx, setIdx] = useState(0)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    if (paused) return
    const id = setInterval(() => setIdx((i) => (i + 1) % HERO_SLIDES.length), 4500)
    return () => clearInterval(id)
  }, [paused])

  const slide = HERO_SLIDES[idx]
  const prev = () => setIdx((i) => (i - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)
  const next = () => setIdx((i) => (i + 1) % HERO_SLIDES.length)

  return (
    <div onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <div className="relative aspect-[16/10] w-full overflow-hidden border border-neutral-200 bg-neutral-100">
        <AnimatePresence mode="wait">
          <motion.img
            key={slide.src}
            src={slide.src}
            alt={slide.alt}
            width="1280"
            height="720"
            loading="eager"
            fetchPriority="high"
            decoding="async"
            initial={{ opacity: 0, scale: 1.02 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
            className="h-full w-full object-cover"
          />
        </AnimatePresence>
        <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-black/60 via-black/20 to-transparent px-3 pb-3 pt-8">
          <div className="flex gap-1.5">
            {HERO_SLIDES.map((s, i) => (
              <button
                key={s.src}
                type="button"
                aria-label={`Slide ${i + 1}`}
                onClick={() => setIdx(i)}
                className={`h-1.5 transition-all ${i === idx ? 'w-7 bg-[#9a7a3f]' : 'w-3 bg-white/60 hover:bg-white'}`}
              />
            ))}
          </div>
          <div className="flex gap-1">
            <button
              type="button"
              aria-label="Previous slide"
              onClick={prev}
              className="inline-flex h-8 w-8 items-center justify-center border border-white/30 bg-black/50 text-white hover:bg-black/80"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label="Next slide"
              onClick={next}
              className="inline-flex h-8 w-8 items-center justify-center border border-white/30 bg-black/50 text-white hover:bg-black/80"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
      <p className="meta mt-2">{slide.caption}</p>
    </div>
  )
}

function Hero() {
  const { settings, vehicles } = useSite()
  const available = vehicles?.filter((v) => v.status === 'available').length
  const from = vehicles?.length ? Math.min(...vehicles.map((v) => v.pricePerDay)) : null
  const depositFrom = vehicles?.length ? Math.min(...vehicles.map((v) => v.deposit)) : null
  const facts = [
    ['Cars from', from ? <><CountUp value={from} format={(n) => inr(Math.round(n))} /> /day</> : '—', 'Km included every day'],
    ['Available now', available != null ? <><CountUp value={available} /> of <CountUp value={vehicles.length} /> cars</> : '—', 'Updated by our team'],
    ['Airport delivery', '24×7 with booking', 'We meet you at arrivals'],
    ['Deposit from', depositFrom ? <CountUp value={depositFrom} format={(n) => inr(Math.round(n))} /> : '—', 'Fully refundable'],
  ]
  return (
    <section className="border-b border-neutral-200 bg-white">
      <div className="container-x pb-10 pt-8 lg:pb-12 lg:pt-12">
        <div className="grid items-center gap-8 lg:grid-cols-[1fr_1.05fr] lg:gap-12">
          <Reveal>
            <Eyebrow>Self-drive rentals · Calicut</Eyebrow>
            <h1 className="h1 mt-3">Rental cars delivered to you in Calicut</h1>
            <p className="lead mt-3 max-w-xl">
              Landing at Calicut International Airport, or need a car at home?
              We bring the car to you, hand over the key, and collect it when you are done.
              Clear per-day pricing, no sign-up, no rental counter.
            </p>
            <div className="mt-6 flex flex-wrap gap-2.5">
              <Link to="/cars" className="btn btn-dark">
                See cars &amp; prices <ArrowRight className="h-4 w-4" />
              </Link>
              <a href={telHref(settings.phone)} className="btn btn-outline">
                <Phone className="h-4 w-4" /> {settings.phone}
              </a>
              <a href={waHref(settings.whatsapp, waText(settings))} target="_blank" rel="noreferrer" className="btn btn-whatsapp">
                <MessageCircle className="h-4 w-4" /> WhatsApp
              </a>
            </div>
            <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm text-neutral-600">
              {['No advance to book', 'Licence + ID only', 'Deposit refundable'].map((t) => (
                <li key={t} className="flex items-center gap-1.5">
                  <BadgeCheck className="h-4 w-4 text-[#9a7a3f]" /> {t}
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal delay={0.08}>
            <HeroSlider />
          </Reveal>
        </div>
        <dl className="mt-10 grid grid-cols-2 border border-neutral-200 bg-paper lg:grid-cols-4">
          {facts.map(([label, value, note], i) => (
            <div key={label} className={`px-4 py-3.5 ${i > 0 ? 'border-l border-neutral-200' : ''} ${i >= 2 ? 'max-lg:border-t max-lg:border-neutral-200' : ''} ${i === 2 ? 'max-lg:border-l-0' : ''}`}>
              <dt className="meta-label">{label}</dt>
              <dd className="num mt-1 text-[17px] font-bold leading-tight text-ink">{value}</dd>
              <dd className="meta mt-0.5">{note}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}

const PROMISES = [
  { icon: Plane, title: 'Airport handover, any hour',
    text: 'Share your flight number and we wait outside arrivals with the car — early morning or midnight, the key is ready when you land.' },
  { icon: Wallet, title: 'Price said upfront',
    text: 'Per-day rent, included km, extra-km rate and deposit are printed on every car. The final total is confirmed on the call before delivery.' },
  { icon: ShieldCheck, title: 'Clean, checked cars',
    text: 'Every car is cleaned, serviced and fuel-checked before handover, and we walk around it with you so the condition is clear to both sides.' },
  { icon: CalendarDays, title: 'One day or many',
    text: 'A day trip to Wayanad or a month at home during your leave — extend on a call at the same per-day rate, subject to the next booking.' },
]

const STEPS = [
  { n: '1', icon: Phone, title: 'Call or WhatsApp',
    text: 'Tell us which car, from when, for how many days, and where to bring it. No app, no sign-up, no advance payment.' },
  { n: '2', icon: MapPin, title: 'We deliver the car',
    text: 'Airport arrivals, your home, hotel or office anywhere in Calicut. We confirm the exact time on the call.' },
  { n: '3', icon: IdCard, title: 'Licence, ID & deposit',
    text: 'Show your driving licence and one ID proof, pay the rent and refundable deposit, and sign the simple rental note.' },
  { n: '4', icon: KeyRound, title: 'Drive, then we collect',
    text: 'The car is yours for the rental period. When you finish, we collect it from the airport or wherever you say.' },
]

export default function HomePage() {
  usePageTitle('')
  const { settings, vehicles, error, reload } = useSite()
  const featured = vehicles
    ? [...vehicles].sort((a, b) => (a.status === 'available' ? 0 : 1) - (b.status === 'available' ? 0 : 1)).slice(0, 6)
    : null
  const cheapest = vehicles?.length
    ? [...vehicles].sort((a, b) => a.pricePerDay - b.pricePerDay)[0] : null

  return (
    <>
      <Hero />

      <section className="container-x py-12 lg:py-14">
        <div className="grid gap-x-8 gap-y-7 sm:grid-cols-2 lg:grid-cols-4">
          {PROMISES.map((t, i) => (
            <Reveal key={t.title} delay={i * 0.05}>
              <t.icon className="h-5 w-5 text-[#9a7a3f]" strokeWidth={1.7} />
              <h2 className="h3 mt-2.5">{t.title}</h2>
              <p className="body-text mt-1.5">{t.text}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="border-y border-neutral-200 bg-cream/50">
        <div className="container-x py-12 lg:py-14">
          <SectionHead eyebrow="Our fleet" title="Cars you can rent today"
            text="Every price is per day and includes daily kilometres. Deposit and extra-km rate are shown on each car — nothing is hidden."
            action={<Link to="/cars" className="btn btn-outline btn-sm">View all cars <ArrowRight className="h-4 w-4" /></Link>} />
          <div className="mt-7">
            {error && !vehicles ? <ErrorRetry message={error} onRetry={reload} />
              : !featured ? (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {[0, 1, 2].map((i) => <VehicleSkeleton key={i} />)}
                </div>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {featured.map((v, i) => <CarCard key={v.id} v={v} index={i} />)}
                </div>
              )}
          </div>
          <p className="meta mt-5">
            Don’t see the car you want, or need it for a longer period?{' '}
            <a href={telHref(settings.phone)} className="text-link">Call {settings.phone}</a> — cars free up through the day.
          </p>
        </div>
      </section>

      <section className="container-x py-12 lg:py-14">
        <SectionHead eyebrow="How it works" title="Renting takes one phone call"
          text="No counter, no queue, no forms in triplicate. This is the whole process, start to finish."
          action={<Link to="/how-it-works" className="btn btn-outline btn-sm">Full details <ArrowRight className="h-4 w-4" /></Link>} />
        <ol className="mt-7 grid gap-px border border-neutral-200 bg-neutral-200 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s, i) => (
            <Reveal key={s.n} delay={i * 0.05} className="bg-white p-5">
              <div className="flex items-center justify-between">
                <span className="flex h-7 w-7 items-center justify-center bg-ink text-sm font-bold text-white">{s.n}</span>
                <s.icon className="h-5 w-5 text-[#9a7a3f]" strokeWidth={1.7} />
              </div>
              <h3 className="h3 mt-4">{s.title}</h3>
              <p className="body-text mt-1.5">{s.text}</p>
            </Reveal>
          ))}
        </ol>
      </section>

      <section className="border-y border-neutral-200 bg-white">
        <div className="container-x py-12 lg:py-14">
          <div className="grid gap-10 lg:grid-cols-2">
            <Reveal>
              <SectionHead eyebrow="Pricing, explained" title="What the per-day price covers" />
              <div className="mt-6 overflow-x-auto border border-neutral-200">
                <table className="data-table">
                  <thead><tr><th>Included in the rent</th><th>Details</th></tr></thead>
                  <tbody>
                    <tr><td>Daily kilometres</td><td>200–250 km/day by car</td></tr>
                    <tr><td>Delivery &amp; collection</td><td>Calicut city &amp; airport*</td></tr>
                    <tr><td>Insurance &amp; papers</td><td>Valid, kept in the car</td></tr>
                    <tr><td>Clean, checked car</td><td>Fuel level noted together</td></tr>
                  </tbody>
                </table>
              </div>
              <div className="mt-4 overflow-x-auto border border-neutral-200">
                <table className="data-table">
                  <thead><tr><th>You pay separately</th><th>Details</th></tr></thead>
                  <tbody>
                    <tr><td>Refundable deposit</td><td>Returned at drop-off</td></tr>
                    <tr><td>Extra kilometres</td><td>Small per-km rate, listed</td></tr>
                    <tr><td>Fuel, toll, parking</td><td>Like your own car</td></tr>
                  </tbody>
                </table>
              </div>
              <p className="meta mt-3">*Delivery terms confirmed on the call. Final total is always confirmed before the car is sent.</p>
            </Reveal>
            <Reveal delay={0.08}>
              <SectionHead eyebrow="Example" title="What 3 days actually costs" />
              {cheapest ? (
                <div className="mt-6 border border-neutral-200 bg-paper p-5">
                  <p className="body-text">
                    Take our most affordable car, the <strong className="text-ink">{cheapest.name}</strong> at{' '}
                    <strong className="num text-ink">{inr(cheapest.pricePerDay)}/day</strong> with{' '}
                    {cheapest.kmPerDay} km included daily:
                  </p>
                  <dl className="mt-4 divide-y divide-neutral-200 text-[15px]">
                    <div className="flex justify-between py-2.5">
                      <dt className="text-neutral-600">Rent · 3 days × {inr(cheapest.pricePerDay)}</dt>
                      <dd className="num font-semibold text-ink">{inr(cheapest.pricePerDay * 3)}</dd>
                    </div>
                    <div className="flex justify-between py-2.5">
                      <dt className="text-neutral-600">Km included · 3 × {cheapest.kmPerDay} km</dt>
                      <dd className="num font-semibold text-ink">{cheapest.kmPerDay * 3} km</dd>
                    </div>
                    <div className="flex justify-between py-2.5">
                      <dt className="text-neutral-600">Refundable deposit (returned)</dt>
                      <dd className="num font-semibold text-ink">{inr(cheapest.deposit)}</dd>
                    </div>
                    <div className="flex justify-between py-2.5">
                      <dt className="font-semibold text-ink">Payable at handover</dt>
                      <dd className="num font-bold text-ink">{inr(cheapest.pricePerDay * 3 + cheapest.deposit)}</dd>
                    </div>
                  </dl>
                  <p className="meta mt-3">
                    Drive beyond {cheapest.kmPerDay * 3} km and extra kilometres are {inr(cheapest.extraKmRate)}/km.
                    Fuel and tolls are yours.
                  </p>
                  <Link to={`/cars/${cheapest.id}`} className="btn btn-dark btn-sm mt-5">
                    Book the {cheapest.name} <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              ) : <div className="skeleton mt-6 h-64 w-full" />}
            </Reveal>
          </div>
        </div>
      </section>

      <section className="container-x py-12 lg:py-14">
        <div className="grid items-start gap-10 lg:grid-cols-2">
          <Reveal>
            <img src="/images/key-handover.webp" width="1280" height="720"
              alt="Key handover — we deliver, you drive" loading="lazy" decoding="async"
              className="aspect-[16/10] w-full border border-neutral-200 object-cover" />
            <div className="mt-6 grid gap-8 sm:grid-cols-2">
              <div>
                <h2 className="h3">Documents you need</h2>
                <ul className="tick-list mt-3">
                  <li>Valid driving licence (Indian or international permit)</li>
                  <li>One government ID — Aadhaar or passport</li>
                  <li>The driver must be the licence holder</li>
                </ul>
              </div>
              <div>
                <h2 className="h3">Good to know</h2>
                <ul className="tick-list mt-3">
                  <li>No advance payment to reserve</li>
                  <li>Deposit returned at drop-off</li>
                  <li>Extend on a call, same daily rate</li>
                </ul>
              </div>
            </div>
          </Reveal>
          <Reveal delay={0.08}>
            <SectionHead eyebrow="Service areas" title="Where we deliver and collect"
              text="Standard delivery covers Calicut city and the airport. Need the car further away, or for a long trip? Ask on the call." />
            <ul className="mt-5 grid gap-x-6 gap-y-2.5 sm:grid-cols-2">
              {AREAS.map((a) => (
                <li key={a} className="flex items-start gap-2 text-[15px] text-neutral-700">
                  <MapPin className="mt-0.5 h-4 w-4 flex-none text-[#9a7a3f]" /> {a}
                </li>
              ))}
            </ul>
            <img src="/images/self-drive.webp" width="1280" height="720"
              alt="Self-drive freedom on a Kerala road" loading="lazy" decoding="async"
              className="mt-7 aspect-[16/8] w-full border border-neutral-200 object-cover" />
          </Reveal>
        </div>
      </section>

      <section className="border-t border-neutral-200 bg-white">
        <div className="container-x grid gap-10 py-12 lg:grid-cols-[1fr_1.5fr] lg:py-14">
          <Reveal>
            <SectionHead eyebrow="Common questions" title="Before you book"
              text="The things customers ask us most. Anything else, one call answers it." />
            <Link to="/how-it-works" className="btn btn-outline btn-sm mt-5">
              All questions &amp; rules <ArrowRight className="h-4 w-4" />
            </Link>
          </Reveal>
          <Reveal delay={0.08}>
            <FaqList items={FAQS.slice(0, 4)} />
          </Reveal>
        </div>
      </section>

      <section className="border-t border-neutral-200 bg-cream/50">
        <div className="container-x py-12 lg:py-14">
          <SectionHead eyebrow="Contact" title="Talk to us directly"
            text="The fastest booking is a phone call. WhatsApp works too — send your flight details and we reply with availability." />
          <div className="mt-7 grid gap-4 sm:grid-cols-3">
            <a href={telHref(settings.phone)} className="border border-neutral-200 bg-white p-5 hover:border-neutral-400">
              <Phone className="h-5 w-5 text-[#9a7a3f]" strokeWidth={1.7} />
              <p className="meta-label mt-3">Call us</p>
              <p className="num mt-1 text-lg font-bold text-ink">{settings.phone}</p>
              <p className="meta mt-1">Fastest way to confirm a car</p>
            </a>
            <a href={waHref(settings.whatsapp, waText(settings))} target="_blank" rel="noreferrer"
              className="border border-neutral-200 bg-white p-5 hover:border-neutral-400">
              <MessageCircle className="h-5 w-5 text-[#1faa55]" strokeWidth={1.7} />
              <p className="meta-label mt-3">WhatsApp</p>
              <p className="mt-1 text-lg font-bold text-ink">Chat with us</p>
              <p className="meta mt-1">Send dates &amp; flight number</p>
            </a>
            <div className="border border-neutral-200 bg-white p-5">
              <Clock className="h-5 w-5 text-[#9a7a3f]" strokeWidth={1.7} />
              <p className="meta-label mt-3">Hours</p>
              <p className="mt-1 text-lg font-bold text-ink">Open every day</p>
              <p className="meta mt-1">Airport pickups round the clock with prior booking</p>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
