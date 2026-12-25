import { useEffect, useState, lazy, Suspense } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { MotionConfig, motion, AnimatePresence } from 'framer-motion'
import { Toaster } from 'react-hot-toast'
import SiteLayout from './pages/site/Layout.jsx'
import HomePage from './pages/site/HomePage.jsx'
// Public pages beyond Home are code-split for fast mobile loads.
const CarsPage = lazy(() => import('./pages/site/CarsPage.jsx'))
const CarDetailPage = lazy(() => import('./pages/site/CarDetailPage.jsx'))
const HowItWorksPage = lazy(() => import('./pages/site/HowItWorksPage.jsx'))
const ContactPage = lazy(() => import('./pages/site/ContactPage.jsx'))
// Admin is code-split so customers on mobile don't download it.
const AdminLayout = lazy(() => import('./pages/admin/Admin.jsx').then((m) => ({ default: m.AdminLayout })))
const AdminLogin = lazy(() => import('./pages/admin/Admin.jsx').then((m) => ({ default: m.AdminLogin })))
const Dashboard = lazy(() => import('./pages/admin/Admin.jsx').then((m) => ({ default: m.Dashboard })))
const AdminVehicles = lazy(() => import('./pages/admin/Vehicles.jsx'))
const AdminInquiries = lazy(() => import('./pages/admin/Inquiries.jsx'))
const AdminSettings = lazy(() => import('./pages/admin/Settings.jsx'))
import { Logo } from './components/ui.jsx'

function PageLoader() {
  const [show, setShow] = useState(true)
  useEffect(() => { const t = setTimeout(() => setShow(false), 500); return () => clearTimeout(t) }, [])
  return (
    <AnimatePresence>
      {show && (
        <motion.div className="fixed inset-0 z-[60] flex flex-col items-center justify-center bg-neutral-950"
          exit={{ opacity: 0 }} transition={{ duration: 0.35 }} aria-hidden="true">
          <motion.div initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 300, damping: 20 }}>
            <Logo dark size="lg" />
          </motion.div>
          <div className="mt-6 h-[3px] w-40 overflow-hidden bg-white/15">
            <motion.div className="h-full bg-[#c6a15b]"
              initial={{ x: '-100%' }} animate={{ x: '0%' }} transition={{ duration: 0.55, ease: 'easeOut' }} />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

const pageFallback = (
  <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6" aria-busy="true">
    <div className="skeleton h-8 w-56" />
    <div className="skeleton mt-3 h-12 w-full max-w-xl" />
    <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <div className="skeleton h-64 w-full" /><div className="skeleton h-64 w-full" /><div className="skeleton h-64 w-full" />
    </div>
  </div>
)

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <PageLoader />
      <Toaster position="top-center" toastOptions={{
        duration: 3200,
        style: { borderRadius: '0', fontWeight: 600, fontSize: '14px', background: '#141311', color: '#fff', padding: '10px 16px' },
        success: { iconTheme: { primary: '#c6a15b', secondary: '#111' } },
      }} />
      <Routes>
        <Route element={<SiteLayout />}>
          <Route index element={<HomePage />} />
          <Route path="cars" element={<Suspense fallback={pageFallback}><CarsPage /></Suspense>} />
          <Route path="cars/:id" element={<Suspense fallback={pageFallback}><CarDetailPage /></Suspense>} />
          <Route path="how-it-works" element={<Suspense fallback={pageFallback}><HowItWorksPage /></Suspense>} />
          <Route path="contact" element={<Suspense fallback={pageFallback}><ContactPage /></Suspense>} />
        </Route>
        <Route path="/admin/login" element={
          <Suspense fallback={<div className="flex min-h-dvh items-center justify-center bg-neutral-950"><Logo dark size="lg" /></div>}>
            <AdminLogin />
          </Suspense>
        } />
        <Route path="/admin" element={
          <Suspense fallback={<div className="flex min-h-dvh items-center justify-center bg-neutral-950"><Logo dark size="lg" /></div>}>
            <AdminLayout />
          </Suspense>
        }>
          <Route index element={<Dashboard />} />
          <Route path="vehicles" element={<AdminVehicles />} />
          <Route path="inquiries" element={<AdminInquiries />} />
          <Route path="settings" element={<AdminSettings />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </MotionConfig>
  )
}
