import { useCallback, useEffect, useState } from 'react'
import { NavLink, Outlet, useNavigate, Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { LayoutDashboard, Car, Inbox, Settings as SettingsIcon, ExternalLink, LogOut, Menu, X, Phone, MessageCircle, Eye, EyeOff, Lock, User } from 'lucide-react'
import toast from 'react-hot-toast'
import { api, fmtDateTime, telHref, waHref } from '../../api.js'
import { Logo, StatusBadge, Spinner, CrossfadeIcon, softSpring, inputCls, labelCls } from '../../components/ui.jsx'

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
      <div className="border-b border-white/10 p-5"><Logo dark size="lg" /><p className="mt-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-neutral-500">Admin panel</p></div>
      <nav className="flex-1 space-y-1 px-3" aria-label="Admin">
        {NAV.map(([to, label, Icon, end]) => (
          <NavLink key={to} to={to} end={end} onClick={() => setDrawer(false)}
            className={({ isActive }) => `flex min-h-11 items-center gap-3 border-l-2 px-3.5 text-sm font-medium transition ${isActive ? 'border-[#c6a15b] bg-white/10 text-white' : 'border-transparent text-neutral-400 hover:bg-white/5 hover:text-white'}`}>
            <Icon className="h-[18px] w-[18px]" /> {label}
          </NavLink>
        ))}
        <Link to="/" className="flex min-h-11 items-center gap-3 border-l-2 border-transparent px-3.5 text-sm font-medium text-neutral-400 hover:bg-white/5 hover:text-white">
          <ExternalLink className="h-[18px] w-[18px]" /> View site
        </Link>
      </nav>
      <div className="p-3">
        <button onClick={logout} className="flex min-h-11 w-full items-center gap-3 border-t border-white/10 px-3.5 text-sm font-medium text-neutral-400 hover:bg-white/5 hover:text-rose-300">
          <LogOut className="h-[18px] w-[18px]" /> Logout
        </button>
      </div>
    </div>
  )
  return (
    <div className="min-h-dvh bg-[#faf9f6] lg:flex">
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
            className="inline-flex h-11 w-11 items-center justify-center border border-white/15">
            <CrossfadeIcon show={drawer} a={<Menu className="h-6 w-6" />} b={<X className="h-6 w-6" />} />
          </button>
          <Logo dark />
        </header>
        <main className="mx-auto w-full max-w-[1200px] p-4 pb-16 md:p-8"><Outlet /></main>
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
    <div className="grid min-h-dvh bg-[#faf9f6] lg:grid-cols-2">
      {/* Left: brand panel */}
      <div className="relative hidden overflow-hidden bg-neutral-950 lg:block">
        <img src="/images/airport-delivery.webp" alt="" className="absolute inset-0 h-full w-full object-cover opacity-80" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-black/10" aria-hidden="true" />
        <div className="relative flex h-full flex-col justify-between p-10">
          <Logo dark size="xl" />
          <div>
            <span className="block h-[3px] w-10 bg-[#c6a15b]" aria-hidden="true" />
            <p className="mt-4 max-w-sm text-[22px] font-semibold leading-snug text-white">Manage vehicles, availability and inquiries.</p>
            <p className="mt-2 text-sm text-neutral-300">Self-drive rental cars, delivered in Calicut &amp; Calicut Intl. Airport.</p>
          </div>
        </div>
      </div>
      {/* Right: form */}
      <div className="flex flex-col">
        <div className="flex items-center justify-between bg-neutral-950 px-5 py-4 lg:hidden">
          <Logo dark />
          <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-neutral-400">Admin</span>
        </div>
        <div className="flex flex-1 items-center justify-center px-5 py-10">
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="w-full max-w-[400px]">
            <p className="eyebrow">V4 Cab Rentals</p>
            <h1 className="mt-2 text-[26px] font-bold tracking-tight text-neutral-900">Admin login</h1>
            <p className="mt-1 text-sm text-neutral-500">Manage vehicles, availability and inquiries.</p>
            <form onSubmit={submit} className="mt-7 border border-neutral-200 bg-white p-6" noValidate>
              <label className={labelCls} htmlFor="login-id">Username or email</label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-neutral-400" />
                <input id="login-id" className={`${inputCls} pl-10`} value={identifier} onChange={(e) => setIdentifier(e.target.value)}
                  autoComplete="username" placeholder="admin" />
              </div>
              <label className={`${labelCls} mt-4`} htmlFor="login-pw">Password</label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-neutral-400" />
                <input id="login-pw" type={showPw ? 'text' : 'password'} className={`${inputCls} pl-10 pr-12`} value={password}
                  onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" placeholder="Your password" />
                <button type="button" onClick={() => setShowPw((o) => !o)} aria-label={showPw ? 'Hide password' : 'Show password'}
                  className="absolute right-0 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center text-neutral-500 hover:text-neutral-900">
                  <CrossfadeIcon show={showPw} a={<Eye className="h-5 w-5" />} b={<EyeOff className="h-5 w-5" />} />
                </button>
              </div>
              {error && <p className="mt-4 border border-rose-200 bg-rose-50 px-3 py-2.5 text-[13px] font-medium text-rose-700" role="alert">{error}</p>}
              <button disabled={busy} type="submit" className="btn btn-dark mt-5 w-full">
                {busy ? <Spinner label="Logging in…" /> : 'Log in'}
              </button>
            </form>
            <Link to="/" className="mt-5 inline-block text-sm font-medium text-neutral-500 underline decoration-[#c6a15b] underline-offset-4 hover:text-neutral-900">← Back to website</Link>
          </motion.div>
        </div>
      </div>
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
  if (error) return <p className=" bg-rose-50 p-4 font-bold text-rose-700" role="alert">{error} <button className="underline" onClick={load}>Retry</button></p>
  if (!data) return (
    <div aria-label="Loading dashboard">
      <div className="skeleton h-9 w-48" />
      <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">{[1, 2, 3, 4].map((i) => <div key={i} className="skeleton h-28" />)}</div>
      <div className="skeleton mt-4 h-64" />
    </div>
  )
  const kpis = [
    ['Total vehicles', data.totalVehicles],
    ['Available now', data.availableNow],
    ['Rented out / booked', data.onTripOrBooked],
    ['New inquiries', data.newInquiries],
  ]
  return (
    <div>
      <h1 className="text-[22px] font-bold tracking-tight">Dashboard</h1>
      <p className="mt-1 text-neutral-500">Today at a glance. Update availability in one tap from Vehicles.</p>
      <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {kpis.map(([label, value], i) => (
          <motion.div key={label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: i * 0.05 }}
            className="border border-neutral-200 bg-white p-5">
            <span className="block h-[3px] w-8 bg-[#c6a15b]" aria-hidden="true" />
            <p className="num mt-3 text-[28px] font-bold leading-none text-neutral-900">{value}</p>
            <p className="mt-2 text-[13px] font-medium text-neutral-500">{label}</p>
          </motion.div>
        ))}
      </div>
      <div className="mt-4 grid gap-4 lg:grid-cols-5">
        <section className=" bg-white p-5 border border-neutral-200 lg:col-span-2">
          <h2 className="text-base font-semibold">Availability overview</h2>
          <ul className="mt-4 space-y-3">
            {['available', 'on_trip', 'booked', 'maintenance'].map((s) => (
              <li key={s} className="flex items-center justify-between gap-2">
                <StatusBadge status={s} />
                <strong className="text-lg">{data.byStatus[s] || 0}</strong>
              </li>
            ))}
          </ul>
          <Link to="/admin/vehicles" className="btn btn-dark mt-5 w-full">
            Manage vehicles
          </Link>
        </section>
        <section className=" bg-white p-5 border border-neutral-200 lg:col-span-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold">Recent inquiries</h2>
            <Link to="/admin/inquiries" className="font-bold text-neutral-500 hover:text-neutral-900">View all →</Link>
          </div>
          {data.recentInquiries.length === 0 ? (
            <p className="mt-4 bg-[#faf9f6] p-4 text-neutral-500">No inquiries yet. New website inquiries will appear here instantly.</p>
          ) : (
            <ul className="mt-3 divide-y divide-neutral-100">
              {data.recentInquiries.map((inq) => (
                <li key={inq.id} className="flex items-center gap-3 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">{inq.name} <span className="font-semibold text-neutral-400">• {inq.vehicleName || 'Any vehicle'}</span></p>
                    <p className="truncate text-sm text-neutral-500">{inq.pickup || '—'} → {inq.drop || '—'} • {fmtDateTime(inq.createdAt)}</p>
                  </div>
                  <span className={`flex-none border px-2 py-0.5 text-[11px] font-semibold capitalize ${inq.status === 'new' ? 'border-[#c6a15b] bg-[#faf3e3] text-neutral-900' : 'border-neutral-200 bg-white text-neutral-600'}`}>
                    {inq.status}
                  </span>
                  <a href={telHref(inq.phone)} aria-label={`Call ${inq.name}`} className="inline-flex h-10 w-10 flex-none items-center justify-center bg-neutral-900 text-white transition hover:bg-neutral-700"><Phone className="h-5 w-5" /></a>
                  <a href={waHref(inq.phone)} target="_blank" rel="noreferrer" aria-label={`WhatsApp ${inq.name}`} className="inline-flex h-10 w-10 flex-none items-center justify-center bg-[#1faa55] text-white transition hover:bg-[#178a44]"><MessageCircle className="h-5 w-5" /></a>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  )
}
