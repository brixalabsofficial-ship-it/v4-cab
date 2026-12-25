import { useCallback, useEffect, useState } from 'react'
import { NavLink, Outlet, useNavigate, Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { LayoutDashboard, Car, Inbox, Settings as SettingsIcon, ExternalLink, LogOut, Menu, X, Phone, MessageCircle, Eye, EyeOff, Lock, User } from 'lucide-react'
import toast from 'react-hot-toast'
import { api, fmtDateTime, telHref, waHref } from '../../api.js'
import { Logo, StatusBadge, Spinner, CrossfadeIcon, softSpring, inputCls, labelCls, FieldError } from '../../components/ui.jsx'

const NAV = [
  ['/admin', 'Dashboard', LayoutDashboard, true],
  ['/admin/vehicles', 'Vehicles', Car, false],
  ['/admin/inquiries', 'Inquiries', Inbox, false],
  ['/admin/settings', 'Settings', SettingsIcon, false],
]

export function AdminLayout() {
  const [drawer, setDrawer] = useState(false)
  const [checking, setChecking] = useState(true)
  const navigate = useNavigate()
  useEffect(() => {
    api.get('/api/admin/me').catch(() => navigate('/admin/login', { replace: true })).finally(() => setChecking(false))
  }, [navigate])
  async function logout() {
    await api.post('/api/admin/logout').catch(() => {})
    toast.success('Logged out')
    navigate('/admin/login', { replace: true })
  }
  if (checking) return (
    <div className="flex min-h-dvh items-center justify-center bg-neutral-950 text-white">
      <div className="text-center"><Logo dark size="lg" /><p className="mt-4"><Spinner label="Loading admin…" /></p></div>
    </div>
  )
  const sidebar = (
    <div className="flex h-full flex-col bg-neutral-950 text-white">
      <div className="p-5"><Logo dark /><p className="mt-2 text-xs font-bold uppercase tracking-widest text-neutral-500">Admin panel</p></div>
      <nav className="flex-1 space-y-1 px-3" aria-label="Admin">
        {NAV.map(([to, label, Icon, end]) => (
          <NavLink key={to} to={to} end={end} onClick={() => setDrawer(false)}
            className={({ isActive }) => `flex min-h-12 items-center gap-3 rounded-[4px] px-3.5 font-bold transition ${isActive ? 'bg-[#f5b301] text-neutral-900' : 'text-neutral-300 hover:bg-white/10'}`}>
            <Icon className="h-5 w-5" /> {label}
          </NavLink>
        ))}
        <Link to="/" className="flex min-h-12 items-center gap-3 rounded-[4px] px-3.5 font-bold text-neutral-300 hover:bg-white/10">
          <ExternalLink className="h-5 w-5" /> View site
        </Link>
      </nav>
      <div className="p-3">
        <button onClick={logout} className="flex min-h-12 w-full items-center gap-3 rounded-[4px] px-3.5 font-bold text-rose-300 hover:bg-white/10">
          <LogOut className="h-5 w-5" /> Logout
        </button>
      </div>
    </div>
  )
  return (
    <div className="min-h-dvh bg-[#faf7f0] lg:flex">
      <aside className="sticky top-0 hidden h-dvh w-64 flex-none lg:block">{sidebar}</aside>
      <AnimatePresence>
        {drawer && (
          <>
            <motion.button aria-label="Close menu" onClick={() => setDrawer(false)}
              className="fixed inset-0 z-40 bg-neutral-950/60 backdrop-blur-sm lg:hidden"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
            <motion.aside className="fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] lg:hidden"
              initial={{ x: -300 }} animate={{ x: 0 }} exit={{ x: -300 }} transition={softSpring}>
              {sidebar}
            </motion.aside>
          </>
        )}
      </AnimatePresence>
      <div className="min-w-0 flex-1">
        <header className="glass sticky top-0 z-30 flex min-h-16 items-center gap-3 px-4 text-white lg:hidden">
          <button onClick={() => setDrawer((o) => !o)} aria-label="Open admin menu" aria-expanded={drawer}
            className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-white/10">
            <CrossfadeIcon show={drawer} a={<Menu className="h-6 w-6" />} b={<X className="h-6 w-6" />} />
          </button>
          <Logo dark />
        </header>
        <main className="mx-auto max-w-6xl p-4 pb-16 md:p-6"><Outlet /></main>
      </div>
    </div>
  )
}

export function AdminLogin() {
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const navigate = useNavigate()
  async function submit(e) {
    e.preventDefault(); setError('')
    if (!identifier.trim() || !password) { setError('Enter your username/email and password.'); return }
    setBusy(true)
    try {
      await api.post('/api/admin/login', { identifier, password })
      toast.success('Welcome back!')
      navigate('/admin', { replace: true })
    } catch (err) { setError(err.message) } finally { setBusy(false) }
  }
  return (
    <div className="flex min-h-dvh items-center justify-center bg-neutral-950 px-4 py-10">
      <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={softSpring} className="w-full max-w-md">
        <div className="text-center"><Logo dark size="lg" />
          <h1 className="mt-4 text-2xl font-black text-white">Admin login</h1>
          <p className="mt-1 text-neutral-400">Manage vehicles, availability and inquiries.</p>
        </div>
        <form onSubmit={submit} className="mt-6 rounded-[4px] bg-white p-6 shadow-2xl" noValidate>
          <label className={labelCls} htmlFor="login-id">Username or email</label>
          <div className="relative">
            <User className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-neutral-400" />
            <input id="login-id" className={`${inputCls} pl-11`} value={identifier} onChange={(e) => setIdentifier(e.target.value)}
              autoComplete="username" placeholder="admin" />
          </div>
          <label className={`${labelCls} mt-4`} htmlFor="login-pw">Password</label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-neutral-400" />
            <input id="login-pw" type={showPw ? 'text' : 'password'} className={`${inputCls} pl-11 pr-14`} value={password}
              onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" placeholder="Your password" />
            <button type="button" onClick={() => setShowPw((o) => !o)} aria-label={showPw ? 'Hide password' : 'Show password'}
              className="absolute right-1 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full text-neutral-500">
              <CrossfadeIcon show={showPw} a={<Eye className="h-5 w-5" />} b={<EyeOff className="h-5 w-5" />} />
            </button>
          </div>
          <FieldError>{error}</FieldError>
          <motion.button whileTap={{ scale: 0.97 }} disabled={busy} type="submit"
            className="mt-5 flex min-h-14 w-full items-center justify-center rounded-full bg-[#f5b301] text-lg font-black text-neutral-900 shadow-lg shadow-[#f5b301]/25 disabled:opacity-70">
            {busy ? <Spinner label="Logging in…" /> : 'Log in'}
          </motion.button>
          <Link to="/" className="mt-4 block text-center font-bold text-neutral-500 hover:text-neutral-900">← Back to website</Link>
        </form>
      </motion.div>
    </div>
  )
}

export function Dashboard() {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const load = useCallback(async () => {
    try { setData(await api.get('/api/admin/dashboard')); setError('') } catch (e) { setError(e.message) }
  }, [])
  // Fetch-on-mount: syncing with the API (external system) is the intended use of an effect here.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { load() }, [load])
  if (error) return <p className="rounded-[4px] bg-rose-50 p-4 font-bold text-rose-700" role="alert">{error} <button className="underline" onClick={load}>Retry</button></p>
  if (!data) return (
    <div aria-label="Loading dashboard">
      <div className="skeleton h-9 w-48" />
      <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">{[1, 2, 3, 4].map((i) => <div key={i} className="skeleton h-28" />)}</div>
      <div className="skeleton mt-4 h-64" />
    </div>
  )
  const kpis = [
    ['Total vehicles', data.totalVehicles, 'bg-neutral-900 text-white'],
    ['Available now', data.availableNow, 'bg-emerald-600 text-white'],
    ['Rented out / booked', data.onTripOrBooked, 'bg-sky-600 text-white'],
    ['New inquiries', data.newInquiries, 'bg-[#f5b301] text-neutral-900'],
  ]
  return (
    <div>
      <h1 className="text-2xl font-black tracking-tight md:text-3xl">Dashboard</h1>
      <p className="mt-1 text-neutral-500">Today at a glance. Update availability in one tap from Vehicles.</p>
      <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {kpis.map(([label, value, cls], i) => (
          <motion.div key={label} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ ...softSpring, delay: i * 0.07 }}
            className={`rounded-[4px] p-5 ${cls}`}>
            <p className="text-4xl font-black">{value}</p>
            <p className="mt-1 font-bold opacity-85">{label}</p>
          </motion.div>
        ))}
      </div>
      <div className="mt-4 grid gap-4 lg:grid-cols-5">
        <section className="rounded-[4px] bg-white p-5 border border-neutral-200 lg:col-span-2">
          <h2 className="text-lg font-black">Availability overview</h2>
          <ul className="mt-4 space-y-3">
            {['available', 'on_trip', 'booked', 'maintenance'].map((s) => (
              <li key={s} className="flex items-center justify-between gap-2">
                <StatusBadge status={s} />
                <strong className="text-lg">{data.byStatus[s] || 0}</strong>
              </li>
            ))}
          </ul>
          <Link to="/admin/vehicles" className="mt-5 flex min-h-12 items-center justify-center rounded-full bg-neutral-900 font-black text-white active:scale-95 transition">
            Manage vehicles
          </Link>
        </section>
        <section className="rounded-[4px] bg-white p-5 border border-neutral-200 lg:col-span-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-black">Recent inquiries</h2>
            <Link to="/admin/inquiries" className="font-bold text-neutral-500 hover:text-neutral-900">View all →</Link>
          </div>
          {data.recentInquiries.length === 0 ? (
            <p className="mt-4 rounded-[4px] bg-[#faf7f0] p-4 text-neutral-500">No inquiries yet. New website inquiries will appear here instantly.</p>
          ) : (
            <ul className="mt-3 divide-y divide-neutral-100">
              {data.recentInquiries.map((inq) => (
                <li key={inq.id} className="flex items-center gap-3 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-black">{inq.name} <span className="font-semibold text-neutral-400">• {inq.vehicleName || 'Any vehicle'}</span></p>
                    <p className="truncate text-sm text-neutral-500">{inq.pickup || '—'} → {inq.drop || '—'} • {fmtDateTime(inq.createdAt)}</p>
                  </div>
                  <span className={`flex-none rounded-full px-2.5 py-1 text-xs font-black ${inq.status === 'new' ? 'bg-[#f5b301] text-neutral-900' : 'bg-neutral-100 text-neutral-600'}`}>
                    {inq.status}
                  </span>
                  <a href={telHref(inq.phone)} aria-label={`Call ${inq.name}`} className="inline-flex h-11 w-11 flex-none items-center justify-center rounded-full bg-neutral-900 text-[#f5b301] active:scale-90 transition"><Phone className="h-5 w-5" /></a>
                  <a href={waHref(inq.phone)} target="_blank" rel="noreferrer" aria-label={`WhatsApp ${inq.name}`} className="inline-flex h-11 w-11 flex-none items-center justify-center rounded-full bg-emerald-600 text-white active:scale-90 transition"><MessageCircle className="h-5 w-5" /></a>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  )
}
