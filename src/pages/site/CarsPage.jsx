import { useMemo, useState } from 'react'
import { Phone } from 'lucide-react'
import { telHref } from '../../api.js'
import { ErrorRetry, VehicleSkeleton } from '../../components/ui.jsx'
import { CarCard, Reveal, usePageTitle, useSite } from './shared.jsx'

const TYPES = ['All', 'Hatchback', 'Sedan', 'SUV', 'MUV', 'Luxury']

export default function CarsPage() {
  usePageTitle('Cars')
  const { settings, vehicles, error, reload } = useSite()
  const [type, setType] = useState('All')
  const [onlyAvailable, setOnlyAvailable] = useState(false)

  const filtered = useMemo(() => {
    if (!vehicles) return []
    return vehicles
      .filter((v) => (type === 'All' || v.type === type) && (!onlyAvailable || v.status === 'available'))
      .sort((a, b) =>
        (a.status === 'available' ? 0 : 1) - (b.status === 'available' ? 0 : 1) ||
        a.pricePerDay - b.pricePerDay)
  }, [vehicles, type, onlyAvailable])

  const availableCount = vehicles?.filter((v) => v.status === 'available').length

  return (
    <section className="container-x pb-24 pt-14 md:pt-20">
      <Reveal className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="h1">Cars</h1>
        <p className="text-sm text-neutral-500" aria-live="polite">
          {vehicles ? `${availableCount} available now` : 'Loading cars…'}
        </p>
      </Reveal>

      <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 border-b border-neutral-200">
        {TYPES.map((t) => (
          <button key={t} type="button" onClick={() => setType(t)} aria-pressed={type === t}
            className={`-mb-px min-h-11 border-b-2 text-[15px] transition ${
              type === t
                ? 'border-[#c6a15b] font-semibold text-ink'
                : 'border-transparent text-neutral-500 hover:text-ink'}`}>
            {t}
          </button>
        ))}
        <button type="button" onClick={() => setOnlyAvailable((o) => !o)} aria-pressed={onlyAvailable}
          className={`-mb-px ml-auto flex min-h-11 items-center gap-2 border-b-2 text-[15px] transition ${
            onlyAvailable
              ? 'border-[#c6a15b] font-semibold text-ink'
              : 'border-transparent text-neutral-500 hover:text-ink'}`}>
          <span className="h-1.5 w-1.5 bg-emerald-500" aria-hidden="true" />
          Available now
        </button>
      </div>

      <div className="mt-12">
        {error && !vehicles ? (
          <ErrorRetry message={error} onRetry={reload} />
        ) : !vehicles ? (
          <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true">
            {[0, 1, 2, 3, 4, 5].map((i) => <VehicleSkeleton key={i} />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center">
            <p className="text-lg font-medium text-ink">No cars match that.</p>
            <p className="mt-2 text-sm text-neutral-500">Try another type, or call us — we may have one coming back.</p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button type="button" className="btn btn-outline"
                onClick={() => { setType('All'); setOnlyAvailable(false) }}>
                Show all cars
              </button>
              <a href={telHref(settings.phone)} className="btn btn-dark">
                <Phone className="h-4 w-4" /> {settings.phone}
              </a>
            </div>
          </div>
        ) : (
          <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((v, i) => <CarCard key={v.id} v={v} index={i} />)}
          </div>
        )}
      </div>
    </section>
  )
}
