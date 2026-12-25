import { useEffect, useState, lazy, Suspense } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { MotionConfig, motion, AnimatePresence } from 'framer-motion'
import { Toaster } from 'react-hot-toast'
import Home from './pages/Home.jsx'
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
  useEffect(() => { const t = setTimeout(() => setShow(false), 650); return () => clearTimeout(t) }, [])
  return (
    <AnimatePresence>
      {show && (
        <motion.div className="fixed inset-0 z-[60] flex flex-col items-center justify-center bg-neutral-950"
          exit={{ opacity: 0, filter: 'blur(6px)' }} transition={{ duration: 0.35 }} aria-hidden="true">
          <motion.div initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 300, damping: 20 }}>
            <Logo dark size="lg" />
          </motion.div>
          <div className="mt-6 h-1.5 w-40 overflow-hidden rounded-full bg-white/15">
            <motion.div className="h-full rounded-full bg-[#f5b301]"
              initial={{ x: '-100%' }} animate={{ x: '0%' }} transition={{ duration: 0.55, ease: 'easeOut' }} />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <PageLoader />
      <Toaster position="top-center" toastOptions={{
        duration: 3200,
        style: { borderRadius: '999px', fontWeight: 700, background: '#111', color: '#fff', padding: '12px 18px' },
        success: { iconTheme: { primary: '#f5b301', secondary: '#111' } },
      }} />
      <Suspense fallback={<div className="flex min-h-dvh items-center justify-center bg-neutral-950"><Logo dark size="lg" /></div>}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="vehicles" element={<AdminVehicles />} />
          <Route path="inquiries" element={<AdminInquiries />} />
          <Route path="settings" element={<AdminSettings />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      </Suspense>
    </MotionConfig>
  )
}
