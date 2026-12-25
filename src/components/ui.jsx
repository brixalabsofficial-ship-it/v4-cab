import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import { STATUS } from '../api.js'

export const spring = { type: 'spring', stiffness: 380, damping: 30 }
export const softSpring = { type: 'spring', stiffness: 260, damping: 26 }

export function Logo({ dark = false, size = 'md' }) {
  const h = size === 'lg' ? 'h-12' : size === 'sm' ? 'h-9' : 'h-10'
  return (
    <img
      src={dark ? '/brand/logo-white-1024.png' : '/brand/logo-dark-1024.png'}
      alt="V4 Cab Rentals"
      className={`${h} w-auto flex-none object-contain`}
    />
  )
}

export function CrossfadeIcon({ show, a, b }) {
  const reduce = useReducedMotion()
  return (
    <span className="relative inline-flex h-6 w-6 items-center justify-center" aria-hidden="true">
      <AnimatePresence mode="wait" initial={false}>
        <motion.span key={show ? 'b' : 'a'} className="inline-flex"
          initial={{ opacity: 0, scale: 0.85, rotate: -20 }}
          animate={{ opacity: 1, scale: 1, rotate: 0 }}
          exit={{ opacity: 0, scale: 0.85, rotate: 20 }}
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
    <span className={`inline-flex items-center gap-1.5 border px-2 py-0.5 text-[11px] font-semibold ${s.badge} ${pulse ? 'pulse-once' : ''}`}>
      <span className={`h-1.5 w-1.5 flex-none ${s.dot} ${status === 'available' ? 'animate-pulse' : ''}`} />
      {s.label}
    </span>
  )
}

export function Spinner({ label }) {
  return <span className="inline-flex items-center gap-2"><span className="spinner" aria-hidden="true" />{label}</span>
}

export function VehicleSkeleton() {
  return (
    <div className="border border-neutral-200 bg-white" aria-hidden="true">
      <div className="skeleton aspect-[16/10] w-full" />
      <div className="space-y-2.5 p-4">
        <div className="skeleton h-4 w-2/3" /><div className="skeleton h-3.5 w-1/2" />
        <div className="skeleton h-3.5 w-3/4" /><div className="skeleton h-10 w-full" />
      </div>
    </div>
  )
}

export function ErrorRetry({ message, onRetry }) {
  return (
    <div className="border border-neutral-200 bg-white p-6 text-center" role="alert">
      <p className="font-semibold text-neutral-900">Couldn’t load right now</p>
      <p className="mt-1 text-sm text-neutral-500">{message}</p>
      <button onClick={onRetry} className="btn btn-dark btn-sm mt-4">
        Try again
      </button>
    </div>
  )
}

export const inputCls = 'w-full min-h-11 border border-neutral-300 bg-white px-3 py-2 text-neutral-900 placeholder:text-neutral-400 focus:border-neutral-900 focus:outline-none'
export const labelCls = 'mb-1 block text-[13px] font-semibold text-neutral-700'
export function FieldError({ children }) {
  return children ? <p className="mt-1 text-[13px] font-medium text-rose-600" role="alert">{children}</p> : null
}
