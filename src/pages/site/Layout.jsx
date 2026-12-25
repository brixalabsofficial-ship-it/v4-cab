import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Car, Clock, Home, Menu, MessageCircle, Phone, X, MapPin } from 'lucide-react'
import { telHref, waHref } from '../../api.js'
import { Logo } from '../../components/ui.jsx'
import { AREAS, SiteProvider, useSite, waText } from './shared.jsx'

const NAV = [
  { to: '/', label: 'Home', end: true },
  { to: '/cars', label: 'Cars' },
  { to: '/how-it-works', label: 'How it works' },
  { to: '/contact', label: 'Contact' },
]

function Header() {
  const { settings } = useSite()
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { setOpen(false) }, [pathname])

  return (
    <header className="sticky top-0 z-40">
      <div className="bg-ink text-neutral-300">
        <div className="container-x flex items-center justify-between gap-4 py-1.5 text-xs">
          <span className="flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 text-[#c6a15b]" />
            Self-drive cars delivered in Calicut &amp; Calicut Airport
          </span>
          <span className="hidden items-center gap-1.5 sm:flex">
            <Clock className="h-3.5 w-3.5 text-[#c6a15b]" />
            Open every day · Airport pickups 24×7
          </span>
        </div>
      </div>
      <div className="glass-light border-b border-neutral-200">
        <div className="container-x flex h-14 items-center justify-between gap-4">
          <Link to="/" aria-label={`${settings.businessName} home`} className="flex-none">
            <Logo size="sm" />
          </Link>
          <nav className="hidden items-center gap-7 md:flex" aria-label="Main">
            {NAV.map((n) => (
              <NavLink key={n.to} to={n.to} end={n.end}
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                {n.label}
              </NavLink>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <a href={waHref(settings.whatsapp, waText(settings))} target="_blank" rel="noreferrer"
              className="btn btn-whatsapp btn-sm hidden lg:inline-flex">
              <MessageCircle className="h-4 w-4" /> WhatsApp
            </a>
            <a href={telHref(settings.phone)} className="btn btn-dark btn-sm hidden sm:inline-flex">
              <Phone className="h-4 w-4" /> {settings.phone}
            </a>
            <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open}
              aria-label={open ? 'Close menu' : 'Open menu'}
              className="inline-flex h-10 w-10 items-center justify-center border border-neutral-300 bg-white text-ink md:hidden">
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
        <AnimatePresence initial={false}>
          {open && (
            <motion.nav aria-label="Mobile"
              initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.22, ease: 'easeOut' }}
              className="overflow-hidden border-t border-neutral-200 md:hidden">
              <div className="px-4 py-2">
                {NAV.map((n) => (
                  <NavLink key={n.to} to={n.to} end={n.end}
                    className={({ isActive }) =>
                      `flex min-h-11 items-center justify-between border-b border-neutral-100 text-[15px] last:border-0 ${isActive ? 'font-semibold text-ink' : 'text-neutral-600'}`}>
                    {n.label}
                    <span className="h-1.5 w-1.5 bg-[#c6a15b] opacity-0 [.active_&]:opacity-100" />
                  </NavLink>
                ))}
                <div className="grid grid-cols-2 gap-2 py-3">
                  <a href={telHref(settings.phone)} className="btn btn-dark btn-sm">
                    <Phone className="h-4 w-4" /> Call us
                  </a>
                  <a href={waHref(settings.whatsapp, waText(settings))} target="_blank" rel="noreferrer" className="btn btn-whatsapp btn-sm">
                    <MessageCircle className="h-4 w-4" /> WhatsApp
                  </a>
                </div>
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </div>
    </header>
  )
}

function Footer() {
  const { settings } = useSite()
  return (
    <footer className="bg-ink pb-24 text-neutral-300 md:pb-0">
      <div className="container-x grid gap-10 py-12 md:grid-cols-2 lg:grid-cols-[1.3fr_.8fr_1fr_1.1fr]">
        <div>
          <Logo dark />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-neutral-400">
            {settings.tagline}. Rent for one day or many — we deliver the car, hand over
            the key, and collect it when you are done.
          </p>
          <p className="mt-4 flex gap-2 text-sm leading-relaxed">
            <MapPin className="mt-0.5 h-4 w-4 flex-none text-[#c6a15b]" />
            <span>{settings.serviceArea}
              {settings.address && <><br /><span className="text-neutral-500">{settings.address}</span></>}
            </span>
          </p>
        </div>
        <nav aria-label="Footer">
          <p className="meta-label">Explore</p>
          <ul className="mt-3 space-y-1">
            {NAV.map((n) => (
              <li key={n.to}>
                <Link to={n.to} className="inline-flex min-h-9 items-center text-sm text-neutral-300 hover:text-white hover:underline hover:underline-offset-4">
                  {n.label}
                </Link>
              </li>
            ))}
            <li>
              <Link to="/how-it-works" className="inline-flex min-h-9 items-center text-sm text-neutral-300 hover:text-white hover:underline hover:underline-offset-4">
                Documents &amp; deposit
              </Link>
            </li>
          </ul>
        </nav>
        <div>
          <p className="meta-label">Contact</p>
          <ul className="mt-3 space-y-1 text-sm">
            <li>
              <a href={telHref(settings.phone)} className="inline-flex min-h-9 items-center gap-2 font-semibold text-white hover:underline hover:underline-offset-4">
                <Phone className="h-4 w-4 text-[#c6a15b]" /> {settings.phone}
              </a>
            </li>
            <li>
              <a href={waHref(settings.whatsapp, waText(settings))} target="_blank" rel="noreferrer"
                className="inline-flex min-h-9 items-center gap-2 hover:text-white hover:underline hover:underline-offset-4">
                <MessageCircle className="h-4 w-4 text-[#c6a15b]" /> WhatsApp us
              </a>
            </li>
            {settings.email && (
              <li>
                <a href={`mailto:${settings.email}`} className="inline-flex min-h-9 items-center hover:text-white hover:underline hover:underline-offset-4">
                  {settings.email}
                </a>
              </li>
            )}
            <li className="flex items-start gap-2 pt-1 text-neutral-400">
              <Clock className="mt-0.5 h-4 w-4 flex-none text-[#c6a15b]" />
              Open every day. Airport delivery and collection round the clock with prior booking.
            </li>
          </ul>
        </div>
        <div>
          <p className="meta-label">Delivery areas</p>
          <ul className="mt-3 grid grid-cols-1 gap-y-1.5 text-sm text-neutral-400">
            {AREAS.slice(0, 6).map((a) => (
              <li key={a} className="flex gap-2">
                <span className="mt-[7px] h-1 w-1 flex-none bg-[#c6a15b]" />{a}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-x flex flex-wrap justify-between gap-x-6 gap-y-1 py-4 text-xs text-neutral-500">
          <p>© {new Date().getFullYear()} {settings.businessName}. All rights reserved.</p>
          <p>Prices are indicative; the final price is confirmed on the call before delivery.</p>
        </div>
      </div>
    </footer>
  )
}

function BottomNav() {
  const { settings } = useSite()
  const { pathname } = useLocation()
  const item = (active) =>
    `flex min-h-[52px] flex-1 flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition ${active ? 'bg-white/10 text-white' : 'text-neutral-400'}`
  return (
    <nav aria-label="Quick actions"
      className="glass fixed inset-x-3 z-40 border border-white/10 md:hidden"
      style={{ bottom: 'calc(0.625rem + env(safe-area-inset-bottom))' }}>
      <div className="flex p-1">
        <NavLink to="/" end aria-current={pathname === '/' ? 'page' : undefined} className={item(pathname === '/')}>
          <Home className="h-[18px] w-[18px]" /> Home
        </NavLink>
        <NavLink to="/cars" aria-current={pathname.startsWith('/cars') ? 'page' : undefined} className={item(pathname.startsWith('/cars'))}>
          <Car className="h-[18px] w-[18px]" /> Cars
        </NavLink>
        <a href={telHref(settings.phone)} className={item(false)} aria-label={`Call ${settings.businessName}`}>
          <Phone className="h-[18px] w-[18px]" /> Call
        </a>
        <a href={waHref(settings.whatsapp, waText(settings))} target="_blank" rel="noreferrer"
          className="flex min-h-[52px] flex-1 flex-col items-center justify-center gap-0.5 bg-[#1faa55] text-[11px] font-semibold text-white transition"
          aria-label="WhatsApp us">
          <MessageCircle className="h-[18px] w-[18px]" /> WhatsApp
        </a>
      </div>
    </nav>
  )
}

export default function SiteLayout() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }) }, [pathname])
  return (
    <SiteProvider>
      <div className="site-root flex min-h-dvh flex-col bg-paper">
        <a href="#main" className="skip-link">Skip to content</a>
        <Header />
        <main id="main" className="flex-1">
          <Outlet />
        </main>
        <Footer />
        <BottomNav />
      </div>
    </SiteProvider>
  )
}
