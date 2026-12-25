import { useCallback, useEffect, useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Pencil, Trash2, Search, Car, X, Eye, EyeOff, Check } from 'lucide-react'
import toast from 'react-hot-toast'
import Swal from 'sweetalert2'
import { api, inr, fmtDateTime, STATUS } from '../../api.js'
import { StatusBadge, Spinner, CrossfadeIcon, softSpring, spring, inputCls, labelCls, FieldError } from '../../components/ui.jsx'

const TYPES = ['Hatchback', 'Sedan', 'SUV', 'MUV', 'Luxury', 'Tempo Traveller']
const FUELS = ['Petrol', 'Diesel', 'CNG', 'Electric', 'Hybrid']
const EMPTY = {
  name: '', type: 'Sedan', seats: 4, fuel: 'Petrol', transmission: 'Manual', ac: true, luggage: 2,
  imageUrl: '', pricePerKm: '', minKm: 100, driverAllowance: 350, extraHourRate: 150,
  features: '', status: 'available', availableFrom: '', statusNote: '', active: true, sortOrder: 0,
}
const toLocalInput = (iso) => {
  if (!iso) return ''
  const d = new Date(iso); if (Number.isNaN(d.getTime())) return ''
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

export default function AdminVehicles() {
  const [vehicles, setVehicles] = useState(null)
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [editing, setEditing] = useState(null) // vehicle or EMPTY-copy or null
  const [statusFor, setStatusFor] = useState(null)
  const [pulseId, setPulseId] = useState('')

  const load = useCallback(async () => {
    try { setVehicles((await api.get('/api/admin/vehicles')).vehicles); setError('') }
    catch (e) { setError(e.message) }
  }, [])
  // Fetch-on-mount: syncing with the API (external system) is the intended use of an effect here.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { load() }, [load])

  const filtered = useMemo(() => (vehicles || []).filter((v) =>
    (statusFilter === 'all' || v.status === statusFilter) &&
    `${v.name} ${v.type}`.toLowerCase().includes(query.toLowerCase())), [vehicles, query, statusFilter])

  // Doherty: optimistic availability toggle with instant feedback, rollback on error
  async function setStatus(v, status, availableFrom = '', statusNote = '') {
    const prev = vehicles
    setVehicles((list) => list.map((x) => x.id === v.id ? { ...x, status, availableFrom, statusNote } : x))
    setPulseId(v.id); setTimeout(() => setPulseId(''), 1200)
    try {
      const { vehicle } = await api.patch(`/api/admin/vehicles/${v.id}/status`, { status, availableFrom, statusNote })
      setVehicles((list) => list.map((x) => x.id === v.id ? vehicle : x))
      toast.success(`${v.name}: ${STATUS[status].label}`)
    } catch (e) { setVehicles(prev); toast.error(e.message) }
  }

  async function remove(v) {
    const res = await Swal.fire({
      title: `Delete ${v.name}?`, text: 'It will be removed from the website permanently.',
      icon: 'warning', showCancelButton: true, confirmButtonText: 'Yes, delete', cancelButtonText: 'Keep it',
      confirmButtonColor: '#e11d48', cancelButtonColor: '#111111',
    })
    if (!res.isConfirmed) return
    try {
      await api.del(`/api/admin/vehicles/${v.id}`)
      setVehicles((list) => list.filter((x) => x.id !== v.id))
      toast.success('Vehicle deleted')
    } catch (e) { toast.error(e.message) }
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black tracking-tight md:text-3xl">Vehicles</h1>
          <p className="mt-1 text-neutral-500">Tap a status to update availability instantly.</p>
        </div>
        <button onClick={() => setEditing({ ...EMPTY })}
          className="inline-flex min-h-12 items-center gap-2 rounded-full bg-[#f5b301] px-5 font-black text-neutral-900 shadow-md shadow-[#f5b301]/30 active:scale-95 transition">
          <Plus className="h-5 w-5" /> Add vehicle
        </button>
      </div>

      <div className="mt-5 flex flex-col gap-2 sm:flex-row">
        <label className="relative flex-1">
          <span className="sr-only">Search vehicles</span>
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-neutral-400" />
          <input className={`${inputCls} pl-11`} placeholder="Search vehicles…" value={query} onChange={(e) => setQuery(e.target.value)} type="search" />
        </label>
        <div className="flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Filter by status">
          {[['all', 'All'], ...Object.entries(STATUS).map(([k, s]) => [k, s.label])].map(([k, label]) => (
            <button key={k} onClick={() => setStatusFilter(k)} aria-pressed={statusFilter === k}
              className={`min-h-11 flex-none rounded-full px-4 font-bold transition active:scale-95 ${statusFilter === k ? 'bg-neutral-900 text-white' : 'bg-white ring-1 ring-neutral-200'}`}>
              {label}
            </button>
          ))}
        </div>
      </div>

      {error ? (
        <p className="mt-5 rounded-2xl bg-rose-50 p-4 font-bold text-rose-700" role="alert">{error} <button className="underline" onClick={load}>Retry</button></p>
      ) : vehicles === null ? (
        <div className="mt-5 grid gap-3" aria-label="Loading vehicles">{[1, 2, 3].map((i) => <div key={i} className="skeleton h-36" />)}</div>
      ) : filtered.length === 0 ? (
        <div className="mt-5 rounded-3xl bg-white p-8 text-center shadow-sm ring-1 ring-black/5">
          <Car className="mx-auto h-12 w-12 text-neutral-300" />
          <p className="mt-3 text-lg font-black">No vehicles here</p>
          <p className="text-neutral-500">Add your first vehicle to show it on the website.</p>
        </div>
      ) : (
        <ul className="mt-5 grid gap-3 xl:grid-cols-2">
          <AnimatePresence mode="popLayout">
            {filtered.map((v) => (
              <motion.li key={v.id} layout initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.97 }}
                transition={softSpring} className={`rounded-3xl bg-white p-4 shadow-sm ring-1 ring-black/5 ${v.active ? '' : 'opacity-60'}`}>
                <div className="flex gap-3">
                  {v.imageUrl
                    ? <img src={v.imageUrl} alt="" className="h-20 w-24 flex-none rounded-2xl object-cover" loading="lazy" />
                    : <span className="flex h-20 w-24 flex-none items-center justify-center rounded-2xl bg-neutral-900"><Car className="h-9 w-9 text-[#f5b301]" /></span>}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-lg font-black">{v.name}</p>
                    <p className="text-sm font-semibold text-neutral-500">{v.type} • {v.seats} seats • {v.fuel} • {v.ac ? 'AC' : 'Non-AC'}</p>
                    <p className="mt-0.5 font-black">{inr(v.pricePerKm)}/km <span className="text-sm font-semibold text-neutral-500">min {v.minKm} km • bata {inr(v.driverAllowance)}</span></p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-2">
                      <StatusBadge status={v.status} pulse={pulseId === v.id} />
                      {!v.active && <span className="rounded-full bg-neutral-200 px-2.5 py-1 text-xs font-black">Hidden from site</span>}
                      {v.status !== 'available' && v.availableFrom && <span className="text-xs font-bold text-neutral-500">from {fmtDateTime(v.availableFrom)}</span>}
                    </div>
                  </div>
                </div>
                {/* One-tap availability */}
                <div className="mt-3 grid grid-cols-4 gap-1.5" role="group" aria-label={`Set availability for ${v.name}`}>
                  {Object.entries(STATUS).map(([k, s]) => (
                    <button key={k} aria-pressed={v.status === k}
                      onClick={() => k === 'available' ? setStatus(v, k) : setStatusFor({ vehicle: v, status: k })}
                      className={`flex min-h-11 items-center justify-center gap-1 rounded-xl px-1 text-[13px] font-black transition active:scale-95 ${v.status === k ? 'bg-neutral-900 text-[#f5b301]' : 'bg-neutral-100 text-neutral-600'}`}>
                      {v.status === k && <Check className="h-4 w-4 flex-none" />}
                      <span className="truncate">{s.label.replace(' now', '')}</span>
                    </button>
                  ))}
                </div>
                <div className="mt-2 flex gap-2">
                  <button onClick={() => setEditing({ ...v, availableFrom: toLocalInput(v.availableFrom) })}
                    className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-[#f5b301]/20 font-black active:scale-95 transition">
                    <Pencil className="h-4 w-4" /> Edit
                  </button>
                  <button onClick={() => remove(v)} aria-label={`Delete ${v.name}`}
                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-rose-50 px-4 font-black text-rose-700 active:scale-95 transition">
                    <Trash2 className="h-4 w-4" /> Delete
                  </button>
                </div>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      )}

      <AnimatePresence>
        {statusFor && (
          <StatusSheet key="status" vehicle={statusFor.vehicle} status={statusFor.status}
            onClose={() => setStatusFor(null)}
            onSave={(from, note) => { setStatus(statusFor.vehicle, statusFor.status, from, note); setStatusFor(null) }} />
        )}
        {editing && (
          <VehicleForm key="form" initial={editing} onClose={() => setEditing(null)}
            onSaved={(saved, isNew) => {
              setVehicles((list) => isNew ? [...(list || []), saved] : list.map((x) => x.id === saved.id ? saved : x))
              setEditing(null)
            }} />
        )}
      </AnimatePresence>
    </div>
  )
}

function F({ label, children, error }) {
  return <div><span className={labelCls}>{label}</span>{children}<FieldError>{error}</FieldError></div>
}

function Sheet({ title, onClose, children }) {
  return (
    <motion.div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-label={title}>
      <motion.button aria-label="Close" onClick={onClose} className="absolute inset-0 bg-neutral-950/60 backdrop-blur-sm"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
      <motion.div initial={{ y: 70, opacity: 0.6 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 80, opacity: 0 }} transition={spring}
        className="relative max-h-[92dvh] w-full max-w-2xl overflow-y-auto rounded-t-[2rem] bg-white p-5 shadow-2xl sm:rounded-[2rem]">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-xl font-black">{title}</h2>
          <button onClick={onClose} aria-label="Close" className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-neutral-100 active:scale-90 transition">
            <X className="h-5 w-5" />
          </button>
        </div>
        {children}
      </motion.div>
    </motion.div>
  )
}

function StatusSheet({ vehicle, status, onClose, onSave }) {
  const [from, setFrom] = useState(toLocalInput(vehicle.availableFrom))
  const [note, setNote] = useState(vehicle.statusNote || '')
  return (
    <Sheet title={`${vehicle.name} — ${STATUS[status].label}`} onClose={onClose}>
      <p className="mt-1 text-sm text-neutral-500">Customers will see this status on the website right away.</p>
      <div className="mt-4 grid gap-3">
        <div><label className={labelCls} htmlFor="st-from">Available from (optional)</label>
          <input id="st-from" type="datetime-local" className={inputCls} value={from} onChange={(e) => setFrom(e.target.value)} /></div>
        <div><label className={labelCls} htmlFor="st-note">Note (optional)</label>
          <input id="st-note" className={inputCls} value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. Back by evening" maxLength={200} /></div>
      </div>
      <button onClick={() => onSave(from ? new Date(from).toISOString() : '', note)}
        className="mt-5 flex min-h-14 w-full items-center justify-center rounded-full bg-[#f5b301] text-lg font-black text-neutral-900 active:scale-[0.98] transition">
        Update status
      </button>
    </Sheet>
  )
}

function VehicleForm({ initial, onClose, onSaved }) {
  const isNew = !initial.id
  const [form, setForm] = useState(initial)
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }))
  const num = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  async function submit(e) {
    e.preventDefault()
    const errs = {}
    if (form.name.trim().length < 2) errs.name = 'Enter the vehicle name'
    if (form.pricePerKm === '' || Number(form.pricePerKm) < 0) errs.pricePerKm = 'Enter price per km'
    if (form.imageUrl && !/^https?:\/\//.test(form.imageUrl)) errs.imageUrl = 'Paste a full image link starting with https://'
    setErrors(errs)
    if (Object.keys(errs).length) return
    setBusy(true)
    const payload = {
      ...form,
      seats: Number(form.seats), luggage: Number(form.luggage), pricePerKm: Number(form.pricePerKm),
      minKm: Number(form.minKm), driverAllowance: Number(form.driverAllowance),
      extraHourRate: Number(form.extraHourRate), sortOrder: Number(form.sortOrder || 0),
      availableFrom: form.availableFrom ? new Date(form.availableFrom).toISOString() : '',
    }
    try {
      const { vehicle } = isNew
        ? await api.post('/api/admin/vehicles', payload)
        : await api.put(`/api/admin/vehicles/${initial.id}`, payload)
      toast.success(isNew ? 'Vehicle added' : 'Vehicle updated')
      onSaved(vehicle, isNew)
    } catch (err) { toast.error(err.message) } finally { setBusy(false) }
  }

  return (
    <Sheet title={isNew ? 'Add vehicle' : `Edit ${initial.name}`} onClose={onClose}>
      <form onSubmit={submit} noValidate className="mt-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <F label="Vehicle name *" error={errors.name}>
            <input aria-label="Vehicle name" className={inputCls} value={form.name} onChange={set('name')} placeholder="e.g. Maruti Swift Dzire" /></F>
          <F label="Type">
            <select aria-label="Type" className={inputCls} value={form.type} onChange={set('type')}>{TYPES.map((t) => <option key={t}>{t}</option>)}</select></F>
          <F label="Seats"><input aria-label="Seats" type="number" min="1" max="60" className={inputCls} value={form.seats} onChange={num('seats')} /></F>
          <F label="Luggage (bags)"><input aria-label="Luggage bags" type="number" min="0" max="30" className={inputCls} value={form.luggage} onChange={num('luggage')} /></F>
          <F label="Fuel">
            <select aria-label="Fuel" className={inputCls} value={form.fuel} onChange={set('fuel')}>{FUELS.map((f) => <option key={f}>{f}</option>)}</select></F>
          <F label="Transmission">
            <select aria-label="Transmission" className={inputCls} value={form.transmission} onChange={set('transmission')}>
              <option>Manual</option><option>Automatic</option></select></F>
          <F label="Price per km (₹) *" error={errors.pricePerKm}>
            <input aria-label="Price per km" type="number" min="0" step="0.5" className={inputCls} value={form.pricePerKm} onChange={num('pricePerKm')} placeholder="16" /></F>
          <F label="Minimum km / day"><input aria-label="Minimum km per day" type="number" min="0" className={inputCls} value={form.minKm} onChange={num('minKm')} /></F>
          <F label="Driver allowance / day (₹)"><input aria-label="Driver allowance" type="number" min="0" className={inputCls} value={form.driverAllowance} onChange={num('driverAllowance')} /></F>
          <F label="Extra hour rate (₹)"><input aria-label="Extra hour rate" type="number" min="0" className={inputCls} value={form.extraHourRate} onChange={num('extraHourRate')} /></F>
          <div className="sm:col-span-2">
            <F label="Photo link (optional)" error={errors.imageUrl}>
              <input aria-label="Photo link" className={inputCls} value={form.imageUrl} onChange={set('imageUrl')} placeholder="Paste an image link (https://…)" inputMode="url" />
            </F>
            {form.imageUrl && /^https?:\/\//.test(form.imageUrl) && (
              <img src={form.imageUrl} alt="Vehicle preview" className="mt-2 h-36 w-full rounded-2xl object-cover ring-1 ring-black/10" />
            )}
            <p className="mt-1.5 text-sm text-neutral-500">No photo? Leave blank — a clean placeholder shows instead.</p>
          </div>
          <div className="sm:col-span-2">
            <F label="Features (comma separated)">
              <input aria-label="Features" className={inputCls} value={form.features} onChange={set('features')} placeholder="AC, Fastag, Extra legroom" /></F>
          </div>
          <F label="Availability">
            <select aria-label="Availability" className={inputCls} value={form.status} onChange={set('status')}>
              {Object.entries(STATUS).map(([k, s]) => <option key={k} value={k}>{s.label}</option>)}
            </select></F>
          <F label="Available from">
            <input aria-label="Available from" type="datetime-local" className={inputCls} value={form.availableFrom || ''} onChange={set('availableFrom')} disabled={form.status === 'available'} /></F>
          <div className="sm:col-span-2">
            <F label="Status note">
              <input aria-label="Status note" className={inputCls} value={form.statusNote} onChange={set('statusNote')} placeholder="e.g. Booked for a wedding trip" maxLength={200} /></F>
          </div>
          <label className="flex min-h-12 cursor-pointer items-center gap-3 rounded-xl bg-neutral-50 px-3 font-bold ring-1 ring-neutral-200">
            <input type="checkbox" className="h-5 w-5 accent-[#f5b301]" checked={form.ac} onChange={set('ac')} /> AC vehicle
          </label>
          <label className="flex min-h-12 cursor-pointer items-center gap-3 rounded-xl bg-neutral-50 px-3 font-bold ring-1 ring-neutral-200">
            <input type="checkbox" className="h-5 w-5 accent-[#f5b301]" checked={form.active} onChange={set('active')} />
            <span className="inline-flex items-center gap-1.5">
              <CrossfadeIcon show={form.active} a={<EyeOff className="h-5 w-5" />} b={<Eye className="h-5 w-5" />} />
              Show on website
            </span>
          </label>
        </div>
        <motion.button whileTap={{ scale: 0.98 }} disabled={busy} type="submit"
          className="mt-5 flex min-h-14 w-full items-center justify-center rounded-full bg-[#f5b301] text-lg font-black text-neutral-900 shadow-lg shadow-[#f5b301]/25 disabled:opacity-70">
          {busy ? <Spinner label="Saving…" /> : isNew ? 'Add vehicle' : 'Save changes'}
        </motion.button>
      </form>
    </Sheet>
  )
}
