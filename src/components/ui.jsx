import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import { STATUS } from '../api.js'

export const spring = { type: 'spring', stiffness: 380, damping: 30 } // rubber-band feel
export const softSpring = { type: 'spring', stiffness: 260, damping: 26 }

export function Logo({ dark = false, size = 'md' }) {
  const h = size === 'lg' ? 'h-11' : 'h-9'
  return (
    <span className="inline-flex items-center gap-2.5">
      <svg viewBox="0 0 112 64" className={`${h} w-auto flex-none`} aria-hidden="true">
        <polyline points="10,8 30,56 50,8" fill="none" stroke="#f5b301" strokeWidth="11" strokeLinecap="square" strokeLinejoin="miter" />
        <polyline points="84,56 84,8 62,40 104,40" fill="none" stroke={dark ? '#ffffff' : '#141414'} strokeWidth="11" strokeLinecap="square" strokeLinejoin="miter" />
      </svg>
      <span className="leading-none">
        <span className={`block text-xl font-black tracking-tight ${dark ? 'text-white' : 'text-neutral-900'}`}>
          V4 <span className="text-[#f5b301]">CAB</span>
        </span>
        <span className={`mt-0.5 block text-[10px] font-semibold uppercase tracking-[0.22em] ${dark ? 'text-neutral-400' : 'text-neutral-500'}`}>
          Ride • Relax • Reach
        </span>
      </span>
    </span>
  )
}

/* Principle 3: crossfade icons with blur */
export function CrossfadeIcon({ show, a, b }) {
  const reduce = useReducedMotion()
  return (
    <span className="relative inline-flex h-6 w-6 items-center justify-center" aria-hidden="true">
      <AnimatePresence mode="wait" initial={false}>
        <motion.span key={show ? 'b' : 'a'} className="inline-flex"
          initial={{ opacity: 0, filter: reduce ? 'none' : 'blur(6px)', scale: 0.8, rotate: -30 }}
          animate={{ opacity: 1, filter: 'blur(0px)', scale: 1, rotate: 0 }}
          exit={{ opacity: 0, filter: reduce ? 'none' : 'blur(6px)', scale: 0.8, rotate: 30 }}
          transition={{ duration: reduce ? 0 : 0.18 }}>
          {show ? b : a}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}

export function StatusBadge({ status, pulse = false }) {
  const s = STATUS[status] || STATUS.available
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-bold ${s.badge} ${pulse ? 'pulse-once' : ''}`}>
      <span className={`h-2 w-2 rounded-full ${s.dot} ${status === 'available' ? 'animate-pulse' : ''}`} />
      {s.label}
    </span>
  )
}

export function Spinner({ label }) {
  return <span className="inline-flex items-center gap-2"><span className="spinner" aria-hidden="true" />{label}</span>
}

export function VehicleSkeleton() {
  return (
    <div className="overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-black/5" aria-hidden="true">
      <div className="skeleton h-44 rounded-none" />
      <div className="space-y-3 p-4">
        <div className="skeleton h-5 w-2/3" /><div className="skeleton h-4 w-1/2" />
        <div className="skeleton h-4 w-3/4" /><div className="skeleton h-12 w-full" />
      </div>
    </div>
  )
}

export function ErrorRetry({ message, onRetry }) {
  return (
    <div className="rounded-3xl bg-white p-8 text-center shadow-sm ring-1 ring-black/5" role="alert">
      <p className="text-4xl" aria-hidden="true">🚕</p>
      <p className="mt-3 font-bold text-neutral-900">Couldn’t load right now</p>
      <p className="mt-1 text-sm text-neutral-500">{message}</p>
      <button onClick={onRetry} className="mt-5 min-h-12 rounded-full bg-neutral-900 px-6 font-bold text-white active:scale-95 transition">
        Try again
      </button>
    </div>
  )
}

export const inputCls = 'w-full min-h-12 rounded-xl border border-neutral-300 bg-white px-3.5 py-2.5 text-neutral-900 placeholder:text-neutral-400 focus:border-[#f5b301] focus:outline-none focus:ring-2 focus:ring-[#f5b301]/40'
export const labelCls = 'mb-1.5 block text-sm font-bold text-neutral-800'
export function FieldError({ children }) {
  return children ? <p className="mt-1.5 text-sm font-medium text-rose-600" role="alert">{children}</p> : null
}
