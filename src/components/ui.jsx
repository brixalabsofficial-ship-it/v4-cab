import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import { STATUS } from '../api.js'

export const spring = { type: 'spring', stiffness: 380, damping: 30 } // rubber-band feel
export const softSpring = { type: 'spring', stiffness: 260, damping: 26 }

export function Logo({ dark = false, size = 'md' }) {
  const h = size === 'lg' ? 'h-14' : 'h-12'
  return (
    <img
      src={dark ? '/brand/logo-white-1024.png' : '/brand/logo-dark-1024.png'}
      alt="V4 Cab Rentals"
      className={`${h} w-auto flex-none object-contain`}
    />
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
    <span className={`inline-flex items-center gap-1.5 rounded-[3px] border px-2 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] ${s.badge} ${pulse ? 'pulse-once' : ''}`}>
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
    <div className="overflow-hidden border border-neutral-200 bg-white" aria-hidden="true">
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
    <div className="border border-neutral-200 bg-white p-8 text-center" role="alert">
      <p className="mt-3 font-bold text-neutral-900">Couldn’t load right now</p>
      <p className="mt-1 text-sm text-neutral-500">{message}</p>
      <button onClick={onRetry} className="mt-5 min-h-12 rounded-[4px] bg-neutral-950 px-6 font-semibold text-white active:scale-95 transition">
        Try again
      </button>
    </div>
  )
}

export const inputCls = 'w-full min-h-12 rounded-[4px] border border-neutral-300 bg-white px-3.5 py-2.5 text-neutral-900 placeholder:text-neutral-400 focus:border-neutral-950 focus:outline-none'
export const labelCls = 'mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.12em] text-neutral-500'
export function FieldError({ children }) {
  return children ? <p className="mt-1.5 text-sm font-medium text-rose-600" role="alert">{children}</p> : null
}
