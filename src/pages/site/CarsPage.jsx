import { useMemo, useState } from 'react'
import { Phone, Search } from 'lucide-react'
import { telHref } from '../../api.js'
import { ErrorRetry, VehicleSkeleton } from '../../components/ui.jsx'
import { CarCard, CtaBand, Eyebrow, Reveal, useSite, usePageTitle } from './shared.jsx'

const TYPES = ['All', 'Hatchback', 'Sedan', 'SUV', 'MUV', 'Luxury']
const SORTS = [
  ['recommended', 'Recommended'],
  ['price-low', 'Price: low to high'],
  ['price-high', 'Price: high to low'],
  ['seats', 'Most seats'],
  ['km', 'Most km included'],
]

export default function CarsPage() {
  usePageTitle('Rental cars')
  const { settings, vehicles, error, reload } = useSite()
  const [query, setQuery] = useState('')
  const [type, setType] = useState('All')
  const [onlyAvailable, setOnlyAvailable] = useState(false)
  const [seats, setSeats] = useState(0)
  const [fuel, setFuel] = useState('All')
  const [sort, setSort] = useState('recommended')

  const filtered = useMemo(() => {
    if (!vehicles) return []
    let list = vehicles.filter((v) =>
      (type === 'All' || v.type === type) &&
      (!onlyAvailable || v.status === 'available') &&
      (seats === 0 || v.seats >= seats) &&
      (fuel === 'All' || v.fuel === fuel) &&
      `${v.name} ${v.type} ${v.fuel} ${v.transmission}`.toLowerCase().includes(query.trim().toLowerCase()))
    if (sort === 'price-low') list = [...list].sort((a, b) => a.pricePerDay - b.pricePerDay)
    if (sort === 'price-high') list = [...list].sort((a, b) => b.pricePerDay - a.pricePerDay)
    if (sort === 'seats') list = [...list].sort((a, b) => b.seats - a.seats)
    if (sort === 'km') list = [...list].sort((a, b) => b.kmPerDay - a.kmPerDay)
    if (sort === 'recommended') {
      list = [...list].sort((a, b) =>
        (a.status === 'available' ? 0 : 1) - (b.status === 'available' ? 0 : 1) ||
        a.pricePerDay - b.pricePerDay)
    }
    return list
  }, [vehicles, type, onlyAvailable, seats, fuel, query, sort])

  const availableCount = vehicles?.filter((v) => v.status === 'available').length
  const selectCls = 'min-h-10 border border-neutral-300 bg-white px-2.5 text-sm text-ink focus:border-ink focus:outline-none'
  const chip = (active) =>
    `min-h-10 flex-none border px-3.5 text-sm font-medium transition ${
      active ? 'border-ink bg-ink text-white' : 'border-neutral-300 bg-white text-neutral-600 hover:border-neutral-500 hover:text-ink'}`

  return (
    <>
      <section className="border-b border-neutral-200 bg-white">
        <div className="container-x py-8 lg:py-10">
          <Reveal>
            <Eyebrow>Our fleet</Eyebrow>
            <h1 className="h1 mt-2">Rental cars in Calicut</h1>
            <p className="lead mt-2 max-w-2xl">
              Per-day prices with kilometres included, delivered to Calicut Airport or anywhere
              in the city. Deposit and extra-km rate are shown on every car.
              {vehicles && <> <strong className="text-ink">{availableCount} of {vehicles.length} cars are available right now.</strong></>}
            </p>
          </Reveal>
        </div>
      </section>

      <div className="glass-light sticky top-[85px] z-30 border-b border-neutral-200">
        <div className="container-x py-3">
          <div className="flex items-center gap-2 overflow-x-auto pb-0.5 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {TYPES.map((t) => (
              <button key={t} type="button" onClick={() => setType(t)} aria-pressed={type === t} className={chip(type === t)}>
                {t}
              </button>
            ))}
            <button type="button" onClick={() => setOnlyAvailable((o) => !o)} aria-pressed={onlyAvailable}
              className={`ml-auto flex min-h-10 flex-none items-center gap-2 border px-3.5 text-sm font-medium transition ${
                onlyAvailable ? 'border-[#9a7a3f] bg-[#f3ead8] text-ink' : 'border-neutral-300 bg-white text-neutral-600 hover:border-neutral-500'}`}>
              <span className="h-2 w-2 bg-emerald-500" />
              Available now
            </button>
          </div>
          <div className="mt-2.5 flex flex-wrap gap-2">
            <label className="relative min-w-[180px] flex-1">
              <span className="sr-only">Search cars</span>
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
              <input value={query} onChange={(e) => setQuery(e.target.value)} type="search"
                placeholder="Search Swift, Innova, SUV…"
                className="min-h-10 w-full border border-neutral-300 bg-white pl-9 pr-3 text-sm text-ink placeholder:text-neutral-400 focus:border-ink focus:outline-none" />
            </label>
            <label className="flex items-center gap-2">
              <span className="meta hidden sm:inline">Seats</span>
              <select aria-label="Minimum seats" value={seats} onChange={(e) => setSeats(Number(e.target.value))} className={selectCls}>
                <option value={0}>Any</option>
                <option value={5}>5+</option>
                <option value={7}>7</option>
              </select>
            </label>
            <label className="flex items-center gap-2">
              <span className="meta hidden sm:inline">Fuel</span>
              <select aria-label="Fuel" value={fuel} onChange={(e) => setFuel(e.target.value)} className={selectCls}>
                {['All', 'Petrol', 'Diesel', 'CNG', 'Electric'].map((f) => (
                  <option key={f} value={f}>{f === 'All' ? 'Any fuel' : f}</option>
                ))}
              </select>
            </label>
            <label className="flex items-center gap-2">
              <span className="meta hidden sm:inline">Sort</span>
              <select aria-label="Sort by" value={sort} onChange={(e) => setSort(e.target.value)} className={selectCls}>
                {SORTS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
            </label>
          </div>
        </div>
      </div>

      <section className="container-x py-8 lg:py-10">
        {error && !vehicles ? <ErrorRetry message={error} onRetry={reload} />
          : !vehicles ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {[0, 1, 2, 3, 4, 5].map((i) => <VehicleSkeleton key={i} />)}
            </div>
          ) : filtered.length === 0 ? (
            <div className="border border-neutral-200 bg-white px-6 py-12 text-center">
              <p className="h3">No cars match those filters</p>
              <p className="body-text mx-auto mt-2 max-w-sm">
                Try clearing a filter — or call us, a car may be freeing up today.
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-2.5">
                <button type="button"
                  onClick={() => { setQuery(''); setType('All'); setOnlyAvailable(false); setSeats(0); setFuel('All') }}
                  className="btn btn-dark btn-sm">
                  Clear filters
                </button>
                <a href={telHref(settings.phone)} className="btn btn-outline btn-sm">
                  <Phone className="h-4 w-4" /> {settings.phone}
                </a>
              </div>
            </div>
          ) : (
            <>
              <p className="meta mb-4" role="status">
                Showing <strong className="text-ink">{filtered.length}</strong> of {vehicles.length} cars
                {type !== 'All' && <> · {type}</>}
                {onlyAvailable && <> · available now</>}
                {' '}· prices per day, km included
              </p>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {filtered.map((v, i) => <CarCard key={v.id} v={v} index={i} />)}
              </div>
            </>
          )}

        <div className="mt-10 grid gap-6 border-t border-neutral-200 pt-7 text-sm leading-relaxed text-neutral-600 md:grid-cols-3">
          <p><strong className="text-ink">How pricing works.</strong> Rent is per day with 200–250 km
            included daily depending on the car. Extra kilometres are charged at the small per-km
            rate printed on each car.</p>
          <p><strong className="text-ink">Deposit.</strong> A refundable security deposit is paid at
            handover and returned when the car comes back in the same condition. No advance is
            needed to reserve.</p>
          <p><strong className="text-ink">Delivery.</strong> We deliver and collect across Calicut city
            and at Calicut International Airport. Fuel, toll and parking during the rental are yours.</p>
        </div>
      </section>

      <CtaBand />
    </>
  )
}
