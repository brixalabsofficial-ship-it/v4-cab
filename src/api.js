// Pages env vars are baked in at build time: set VITE_API_URL before building.
// Fallback points at the demo API so a build without the env var still works.
const API_BASE = import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV ? 'http://localhost:4100' : 'https://v4-cab-api.onrender.com')

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error || 'Something went wrong. Please try again.')
  return data
}
export const api = {
  get: (p) => request(p),
  post: (p, body) => request(p, { method: 'POST', body: JSON.stringify(body ?? {}) }),
  put: (p, body) => request(p, { method: 'PUT', body: JSON.stringify(body ?? {}) }),
  patch: (p, body) => request(p, { method: 'PATCH', body: JSON.stringify(body ?? {}) }),
  del: (p) => request(p, { method: 'DELETE' }),
}

export const STATUS = {
  available: { label: 'Available now', dot: 'bg-emerald-500', badge: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
  on_trip: { label: 'On trip', dot: 'bg-sky-500', badge: 'bg-sky-100 text-sky-800 border-sky-200' },
  booked: { label: 'Booked', dot: 'bg-violet-500', badge: 'bg-violet-100 text-violet-800 border-violet-200' },
  maintenance: { label: 'Maintenance', dot: 'bg-rose-500', badge: 'bg-rose-100 text-rose-800 border-rose-200' },
}
export const inr = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`
export const telHref = (phone) => `tel:${String(phone || '').replace(/[^\d+]/g, '')}`
export const waHref = (whatsapp, text) =>
  `https://wa.me/${String(whatsapp || '').replace(/[^\d]/g, '')}${text ? `?text=${encodeURIComponent(text)}` : ''}`
export function fmtDateTime(iso) {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  return d.toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })
}
