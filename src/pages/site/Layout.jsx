import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Car, Home, Menu, MessageCircle, Phone, X } from 'lucide-react'
import { telHref, waHref } from '../../api.js'
import { Logo } from '../../components/ui.jsx'
import { SiteProvider, useSite, waText } from './shared.jsx'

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
    <header className="glass-light sticky top-0 z-40 border-b border-neutral-200/70">
      <div className="container-x flex h-16 items-center justify-between gap-4">
        <Link to="/" aria-label={`${settings.businessName} home`} className="flex-none">
          <Logo size="sm" />
        </Link>
        <nav className="hidden items-center gap-8 md:flex" aria-label="Main">
          {NAV.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.end}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              {n.label}
            </NavLink>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <a href={telHref(settings.phone)} className="btn btn-dark btn-sm hidden sm:inline-flex">
            <Phone className="h-4 w-4" /> {settings.phone}
          </a>
          <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open}
            aria-label={open ? 'Close menu' : 'Open menu'}
            className="inline-flex h-10 w-10 items-center justify-center text-ink md:hidden">
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>
      <AnimatePresence initial={false}>
        {open && (
          <motion.nav aria-label="Mobile"
            initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.22, ease: 'easeOut' }}
            className="overflow-hidden border-t border-neutral-200/70 md:hidden">
            <div className="px-4 py-2">
              {NAV.map((n) => (
                <NavLink key={n.to} to={n.to} end={n.end}
                  className={({ isActive }) =>
                    `flex min-h-12 items-center text-base ${isActive ? 'font-semibold text-ink' : 'text-neutral-600'}`}>
                  {n.label}
                </NavLink>
              ))}
              <div className="grid grid-cols-2 gap-2 pb-4 pt-2">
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
    </header>
  )
}

function Footer() {
  const { settings } = useSite()
  return (
    <footer className="bg-ink pb-28 text-neutral-400 md:pb-0">
      <div className="container-x flex flex-col gap-10 py-14 md:flex-row md:items-start md:justify-between">
        <div>
          <Logo dark />
          <p className="mt-4 text-sm">Self-drive cars, delivered in Calicut.</p>
        </div>
        <nav aria-label="Footer" className="flex flex-col gap-1">
          {NAV.map((n) => (
            <Link key={n.to} to={n.to} className="inline-flex min-h-9 items-center text-sm hover:text-white">
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="flex flex-col gap-1 text-sm">
          <a href={telHref(settings.phone)} className="num inline-flex min-h-9 items-center font-semibold text-white hover:underline hover:underline-offset-4">
            {settings.phone}
          </a>
          <a href={waHref(settings.whatsapp, waText(settings))} target="_blank" rel="noreferrer"
            className="inline-flex min-h-9 items-center hover:text-white">
            WhatsApp us
          </a>
          {settings.email && (
            <a href={`mailto:${settings.email}`} className="inline-flex min-h-9 items-center hover:text-white">
              {settings.email}
            </a>
          )}
          <p className="pt-1">{settings.serviceArea}</p>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-x flex flex-wrap justify-between gap-x-6 gap-y-1 py-4 text-xs text-neutral-500">
          <p>© {new Date().getFullYear()} {settings.businessName}</p>
          <p>Final price confirmed on the call.</p>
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
