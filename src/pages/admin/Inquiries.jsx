import { useCallback, useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Phone, MessageCircle, Trash2, Inbox, MapPin, Users, Clock, ChevronDown } from 'lucide-react'
import toast from 'react-hot-toast'
import Swal from 'sweetalert2'
import { api, fmtDateTime, telHref, waHref } from '../../api.js'
import { CrossfadeIcon, softSpring } from '../../components/ui.jsx'

const TABS = [['all', 'All'], ['new', 'New'], ['contacted', 'Contacted'], ['closed', 'Closed']]
const BADGE = { new: 'bg-[#f5b301] text-neutral-900', contacted: 'bg-sky-100 text-sky-800', closed: 'bg-neutral-200 text-neutral-600' }

export default function AdminInquiries() {
  const [tab, setTab] = useState('all')
  const [inquiries, setInquiries] = useState(null)
  const [counts, setCounts] = useState({ new: 0, contacted: 0, closed: 0 })
  const [error, setError] = useState('')
  const [openId, setOpenId] = useState('')

  const load = useCallback(async () => {
    try {
      const data = await api.get(`/api/admin/inquiries${tab === 'all' ? '' : `?status=${tab}`}`)
      setError(''); setInquiries(data.inquiries); setCounts(data.counts)
    } catch (e) { setError(e.message) }
  }, [tab])
  // Fetch-on-mount: syncing with the API (external system) is the intended use of an effect here.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { load() }, [load])

  async function setStatus(inq, status) {
    const prev = inquiries
    setInquiries((list) => list.map((x) => x.id === inq.id ? { ...x, status } : x)) // optimistic
    try {
      await api.patch(`/api/admin/inquiries/${inq.id}/status`, { status })
      toast.success(`Marked ${status}`)
      load()
    } catch (e) { setInquiries(prev); toast.error(e.message) }
  }
  async function remove(inq) {
    const res = await Swal.fire({
      title: `Delete inquiry from ${inq.name}?`, icon: 'warning', showCancelButton: true,
      confirmButtonText: 'Yes, delete', cancelButtonText: 'Keep it',
      confirmButtonColor: '#e11d48', cancelButtonColor: '#111111',
    })
    if (!res.isConfirmed) return
    try {
      await api.del(`/api/admin/inquiries/${inq.id}`)
      toast.success('Inquiry deleted'); load()
    } catch (e) { toast.error(e.message) }
  }

  return (
    <div>
      <h1 className="text-2xl font-black tracking-tight md:text-3xl">Inquiries</h1>
      <p className="mt-1 text-neutral-500">Website inquiries land here. Call or WhatsApp the customer in one tap.</p>
      <div className="mt-5 flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Inquiry status">
        {TABS.map(([k, label]) => (
          <button key={k} role="tab" aria-selected={tab === k} onClick={() => { setTab(k); setInquiries(null); setError('') }}
            className={`inline-flex min-h-11 flex-none items-center gap-2 rounded-full px-4 font-bold transition active:scale-95 ${tab === k ? 'bg-neutral-900 text-white' : 'bg-white ring-1 ring-neutral-200'}`}>
            {label}
            {k !== 'all' && counts[k] > 0 && (
              <span className={`rounded-full px-2 py-0.5 text-xs font-black ${tab === k ? 'bg-[#f5b301] text-neutral-900' : 'bg-neutral-100'}`}>{counts[k]}</span>
            )}
          </button>
        ))}
      </div>

      {error ? (
        <p className="mt-5 rounded-[4px] bg-rose-50 p-4 font-bold text-rose-700" role="alert">{error} <button className="underline" onClick={load}>Retry</button></p>
      ) : inquiries === null ? (
        <div className="mt-5 grid gap-3" aria-label="Loading inquiries">{[1, 2, 3].map((i) => <div key={i} className="skeleton h-28" />)}</div>
      ) : inquiries.length === 0 ? (
        <div className="mt-5 rounded-[4px] bg-white p-8 text-center border border-neutral-200">
          <Inbox className="mx-auto h-12 w-12 text-neutral-300" />
          <p className="mt-3 text-lg font-black">No {tab === 'all' ? '' : tab} inquiries</p>
          <p className="text-neutral-500">When a customer inquires on the website, it appears here instantly.</p>
        </div>
      ) : (
        <ul className="mt-5 grid gap-3 lg:grid-cols-2">
          <AnimatePresence mode="popLayout">
            {inquiries.map((inq) => {
              const open = openId === inq.id
              return (
                <motion.li key={inq.id} layout initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.97 }}
                  transition={softSpring} className="rounded-[4px] bg-white p-4 border border-neutral-200">
                  <div className="flex items-start gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-lg font-black">{inq.name}</p>
                      <p className="truncate text-sm font-semibold text-neutral-500">
                        {inq.vehicleName || 'Any vehicle'} • {fmtDateTime(inq.createdAt)}
                      </p>
                    </div>
                    <span className={`flex-none rounded-full px-2.5 py-1 text-xs font-black capitalize ${BADGE[inq.status]}`}>{inq.status}</span>
                  </div>
                  <p className="mt-2 flex items-center gap-1.5 font-semibold text-neutral-700">
                    <MapPin className="h-4 w-4 flex-none text-neutral-400" />
                    <span className="truncate">{inq.pickup || 'Delivery place not given'} → {inq.drop || 'Return not given'}</span>
                  </p>
                  <AnimatePresence initial={false}>
                    {open && (
                      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                        transition={softSpring} className="overflow-hidden">
                        <dl className="mt-3 space-y-1.5 rounded-[4px] bg-[#faf7f0] p-3.5 text-sm font-medium text-neutral-700">
                          <div className="flex gap-2"><Phone className="h-4 w-4" /> {inq.phone}</div>
                          {inq.travelAt && <div className="flex gap-2"><Clock className="h-4 w-4" /> Travel: {fmtDateTime(inq.travelAt)}</div>}
                          <div className="flex gap-2"><Users className="h-4 w-4" /> {inq.passengers} day{inq.passengers === 1 ? '' : 's'} rental</div>
                          {inq.note && <div>Note: {inq.note}</div>}
                        </dl>
                      </motion.div>
                    )}
                  </AnimatePresence>
                  <div className="mt-3 flex gap-2">
                    <a href={telHref(inq.phone)} className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full bg-neutral-900 font-black text-white active:scale-95 transition">
                      <Phone className="h-5 w-5 text-[#f5b301]" /> Call
                    </a>
                    <a href={waHref(inq.phone, `Hi ${inq.name}, this is V4 Cab regarding your ${inq.vehicleName || 'rental car'} booking.`)}
                      target="_blank" rel="noreferrer"
                      className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full bg-emerald-600 font-black text-white active:scale-95 transition">
                      <MessageCircle className="h-5 w-5" /> WhatsApp
                    </a>
                    <button onClick={() => setOpenId(open ? '' : inq.id)} aria-expanded={open} aria-label={open ? 'Hide details' : 'Show details'}
                      className="inline-flex min-h-12 w-12 items-center justify-center rounded-full bg-neutral-100 active:scale-90 transition">
                      <CrossfadeIcon show={open} a={<ChevronDown className="h-5 w-5" />} b={<ChevronDown className="h-5 w-5 rotate-180" />} />
                    </button>
                  </div>
                  <div className="mt-2 flex gap-2">
                    {['new', 'contacted', 'closed'].filter((s) => s !== inq.status).map((s) => (
                      <button key={s} onClick={() => setStatus(inq, s)}
                        className="min-h-11 flex-1 rounded-[4px] bg-neutral-100 font-black capitalize active:scale-95 transition">
                        Mark {s}
                      </button>
                    ))}
                    <button onClick={() => remove(inq)} aria-label={`Delete inquiry from ${inq.name}`}
                      className="inline-flex min-h-11 items-center justify-center rounded-[4px] bg-rose-50 px-3.5 font-black text-rose-700 active:scale-95 transition">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </motion.li>
              )
            })}
          </AnimatePresence>
        </ul>
      )}
    </div>
  )
}
