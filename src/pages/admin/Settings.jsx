import { useCallback, useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Save, Phone, MessageCircle } from 'lucide-react'
import toast from 'react-hot-toast'
import { api, telHref, waHref } from '../../api.js'
import { Spinner, inputCls, labelCls } from '../../components/ui.jsx'

export default function AdminSettings() {
  const [form, setForm] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const load = useCallback(async () => {
    try { setForm((await api.get('/api/settings')).settings); setError('') } catch (e) { setError(e.message) }
  }, [])
  // Fetch-on-mount: syncing with the API (external system) is the intended use of an effect here.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { load() }, [load])
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  async function submit(e) {
    e.preventDefault(); setBusy(true)
    try {
      const { settings } = await api.put('/api/admin/settings', form)
      setForm(settings)
      toast.success('Settings saved — website updated')
    } catch (err) { toast.error(err.message) } finally { setBusy(false) }
  }

  if (error) return <p className="rounded-[4px] bg-rose-50 p-4 font-bold text-rose-700" role="alert">{error} <button className="underline" onClick={load}>Retry</button></p>
  if (!form) return <div aria-label="Loading settings"><div className="skeleton h-9 w-40" /><div className="skeleton mt-5 h-96" /></div>

  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-black tracking-tight md:text-3xl">Settings</h1>
      <p className="mt-1 text-neutral-500">Business details shown on the website. Changes go live instantly after saving.</p>
      <form onSubmit={submit} className="mt-5 rounded-[4px] bg-white p-5 border border-neutral-200">
        <div className="grid gap-4 sm:grid-cols-2">
          <F label="Business name" k="businessName" value={form.businessName} onChange={set('businessName')} placeholder="V4 Cab" />
          <F label="Tagline" k="tagline" value={form.tagline} onChange={set('tagline')} placeholder="Your ride, one call away" />
          <div>
            <F label="Phone number (for Call buttons)" k="phone" value={form.phone} onChange={set('phone')} placeholder="+91 98765 43210" inputMode="tel" />
            {form.phone && <a href={telHref(form.phone)} className="mt-1.5 inline-flex min-h-11 items-center gap-1.5 font-bold text-neutral-600"><Phone className="h-4 w-4" /> Test call link</a>}
          </div>
          <div>
            <F label="WhatsApp number" k="whatsapp" value={form.whatsapp} onChange={set('whatsapp')} placeholder="919876543210" inputMode="tel"
              hint="Country code + number, digits only. Example: 919876543210" />
            {form.whatsapp && <a href={waHref(form.whatsapp)} target="_blank" rel="noreferrer" className="mt-1.5 inline-flex min-h-11 items-center gap-1.5 font-bold text-emerald-700"><MessageCircle className="h-4 w-4" /> Test WhatsApp link</a>}
          </div>
          <F label="Email" k="email" value={form.email} onChange={set('email')} placeholder="hello@v4cab.in" inputMode="email" />
          <F label="Service area" k="serviceArea" value={form.serviceArea} onChange={set('serviceArea')} placeholder="Calicut, Wayanad, airport drops…" />
          <div className="sm:col-span-2"><F label="Address" k="address" value={form.address} onChange={set('address')} placeholder="Shop address shown in footer" /></div>
          <div className="sm:col-span-2"><F label="Homepage headline" k="heroTitle" value={form.heroTitle} onChange={set('heroTitle')} placeholder="Your rental car, delivered to you." /></div>
          <div className="sm:col-span-2">
            <label className={labelCls} htmlFor="set-heroSubtitle">Homepage sub-text</label>
            <textarea id="set-heroSubtitle" rows="2" className={inputCls} value={form.heroSubtitle} onChange={set('heroSubtitle')} />
          </div>
        </div>
        <motion.button whileTap={{ scale: 0.98 }} disabled={busy} type="submit"
          className="mt-6 flex min-h-14 w-full items-center justify-center gap-2 rounded-full bg-[#c6a15b] text-lg font-black text-neutral-900 shadow-lg shadow-[#c6a15b]/25 disabled:opacity-70 sm:w-auto sm:px-10">
          {busy ? <Spinner label="Saving…" /> : <><Save className="h-5 w-5" /> Save settings</>}
        </motion.button>
      </form>
    </div>
  )
}

function F({ label, k, hint, ...props }) {
  return (
    <div>
      <label className={labelCls} htmlFor={`set-${k}`}>{label}</label>
      <input id={`set-${k}`} className={inputCls} {...props} />
      {hint && <p className="mt-1 text-sm text-neutral-500">{hint}</p>}
    </div>
  )
}
