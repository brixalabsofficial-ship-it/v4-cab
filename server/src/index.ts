import 'dotenv/config'
import express, { type Request, type Response, type NextFunction } from 'express'
import cors from 'cors'
import helmet from 'helmet'
import cookieParser from 'cookie-parser'
import rateLimit from 'express-rate-limit'
import jwt from 'jsonwebtoken'
import bcrypt from 'bcryptjs'
import { z } from 'zod'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { initDb, run, get, all, usingPostgres } from './db.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const PORT = Number(process.env.PORT || 4100)
const isProd = process.env.NODE_ENV === 'production'
const JWT_SECRET = process.env.JWT_SECRET || 'dev-only-secret-change-me'
const ADMIN_USERNAME = process.env.ADMIN_USERNAME || 'admin'
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@v4cab.in'
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'ChangeMe@123'
if (isProd && (!process.env.JWT_SECRET || !process.env.ADMIN_PASSWORD)) {
  console.error('[v4-cab] JWT_SECRET and ADMIN_PASSWORD must be set in production'); process.exit(1)
}
const adminHash = bcrypt.hashSync(ADMIN_PASSWORD, 10)
const origins = (process.env.CLIENT_ORIGIN || 'http://localhost:5175').split(',').map((s) => s.trim())

const app = express()
app.set('trust proxy', 1)
app.use(helmet({ contentSecurityPolicy: false }))
app.use(cors({ origin: (origin, cb) => cb(null, !origin || origins.includes(origin) || !isProd), credentials: true }))
app.use(express.json({ limit: '200kb' }))
app.use(cookieParser())

const now = () => new Date().toISOString()
const asyncH = (fn: (req: Request, res: Response) => Promise<unknown>) =>
  (req: Request, res: Response, next: NextFunction) => { fn(req, res).catch(next) }

// ---------- shapes ----------
type Row = Record<string, unknown>
const vehicleOut = (v: Row) => ({
  id: v.id, name: v.name, type: v.type, seats: Number(v.seats), fuel: v.fuel,
  transmission: v.transmission, ac: Boolean(Number(v.ac)), luggage: Number(v.luggage),
  imageUrl: v.image_url, pricePerKm: Number(v.price_per_km), minKm: Number(v.min_km),
  driverAllowance: Number(v.driver_allowance), extraHourRate: Number(v.extra_hour_rate),
  features: v.features, status: v.status, availableFrom: v.available_from,
  statusNote: v.status_note, active: Boolean(Number(v.active)), sortOrder: Number(v.sort_order),
  createdAt: v.created_at, updatedAt: v.updated_at,
})
const inquiryOut = (i: Row) => ({
  id: i.id, vehicleId: i.vehicle_id, vehicleName: i.vehicle_name, name: i.name, phone: i.phone,
  pickup: i.pickup, drop: i.drop_location, travelAt: i.travel_at, passengers: Number(i.passengers),
  note: i.note, status: i.status, createdAt: i.created_at, updatedAt: i.updated_at,
})
const settingsOut = (s: Row) => ({
  businessName: s.business_name, phone: s.phone, whatsapp: s.whatsapp, email: s.email,
  address: s.address, serviceArea: s.service_area, tagline: s.tagline,
  heroTitle: s.hero_title, heroSubtitle: s.hero_subtitle,
})

// ---------- auth ----------
function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const token = req.cookies?.v4_admin || (req.headers.authorization || '').replace('Bearer ', '')
  if (!token) return res.status(401).json({ error: 'Please log in again.' })
  try { jwt.verify(token, JWT_SECRET); next() }
  catch { return res.status(401).json({ error: 'Session expired. Please log in again.' }) }
}
const loginLimiter = rateLimit({ windowMs: 15 * 60_000, max: 20, standardHeaders: true, legacyHeaders: false,
  message: { error: 'Too many login attempts. Try again in 15 minutes.' } })
const inquiryLimiter = rateLimit({ windowMs: 10 * 60_000, max: 30, standardHeaders: true, legacyHeaders: false,
  message: { error: 'Too many inquiries. Please call us instead.' } })

app.post('/api/admin/login', loginLimiter, asyncH(async (req, res) => {
  const body = z.object({ identifier: z.string().min(1).max(120), password: z.string().min(1).max(200) }).parse(req.body)
  const id = body.identifier.trim().toLowerCase()
  const okId = id === ADMIN_USERNAME.toLowerCase() || id === ADMIN_EMAIL.toLowerCase()
  const okPw = await bcrypt.compare(body.password, adminHash)
  if (!okId || !okPw) return res.status(401).json({ error: 'Wrong username/email or password.' })
  const token = jwt.sign({ role: 'admin' }, JWT_SECRET, { expiresIn: '7d' })
  const sameSite = (process.env.COOKIE_SAMESITE || (isProd ? 'none' : 'lax')) as 'lax' | 'none' | 'strict'
  res.cookie('v4_admin', token, {
    httpOnly: true, sameSite,
    secure: process.env.COOKIE_SECURE ? process.env.COOKIE_SECURE === 'true' : isProd || sameSite === 'none',
    maxAge: 7 * 24 * 3600_000, path: '/',
  })
  res.json({ ok: true, username: ADMIN_USERNAME })
}))
app.post('/api/admin/logout', (_req, res) => {
  const sameSite = (process.env.COOKIE_SAMESITE || (isProd ? 'none' : 'lax')) as 'lax' | 'none' | 'strict'
  res.clearCookie('v4_admin', { path: '/', httpOnly: true, sameSite,
    secure: process.env.COOKIE_SECURE ? process.env.COOKIE_SECURE === 'true' : isProd || sameSite === 'none' })
  res.json({ ok: true })
})
app.get('/api/admin/me', requireAdmin, (_req, res) => res.json({ ok: true, username: ADMIN_USERNAME }))

// ---------- public ----------
app.get(['/api/health', '/health'], (_req, res) => res.json({ ok: true, service: 'v4-cab', db: usingPostgres ? 'postgres' : 'sqlite', time: now() }))

app.get('/api/vehicles', asyncH(async (_req, res) => {
  const rows = await all('SELECT * FROM vehicles WHERE active = ? ORDER BY sort_order ASC, price_per_km ASC', [1])
  res.json({ vehicles: rows.map(vehicleOut) })
}))
app.get('/api/settings', asyncH(async (_req, res) => {
  const s = await get('SELECT * FROM settings WHERE id = ?', [1])
  res.json({ settings: s ? settingsOut(s) : null })
}))

const phoneRe = /^[+]?[\d\s()-]{10,16}$/
const inquirySchema = z.object({
  vehicleId: z.string().max(80).optional().default(''),
  vehicleName: z.string().max(120).optional().default(''),
  name: z.string().trim().min(2, 'Please enter your name').max(80),
  phone: z.string().trim().regex(phoneRe, 'Enter a valid phone number'),
  pickup: z.string().trim().max(160).optional().default(''),
  drop: z.string().trim().max(160).optional().default(''),
  travelAt: z.string().max(40).optional().default(''),
  passengers: z.coerce.number().int().min(1).max(60).optional().default(1),
  note: z.string().trim().max(500).optional().default(''),
})
app.post('/api/inquiries', inquiryLimiter, asyncH(async (req, res) => {
  const b = inquirySchema.parse(req.body)
  const id = crypto.randomUUID(); const t = now()
  await run(`INSERT INTO inquiries (id, vehicle_id, vehicle_name, name, phone, pickup, drop_location,
    travel_at, passengers, note, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [id, b.vehicleId, b.vehicleName, b.name, b.phone, b.pickup, b.drop, b.travelAt, b.passengers, b.note, 'new', t, t])
  res.status(201).json({ ok: true, id })
}))

// ---------- admin: dashboard ----------
app.get('/api/admin/dashboard', requireAdmin, asyncH(async (_req, res) => {
  const vehicles = await all('SELECT * FROM vehicles ORDER BY sort_order ASC')
  const inquiries = await all('SELECT * FROM inquiries ORDER BY created_at DESC LIMIT 8')
  const newCount = await get<{ c: number }>('SELECT COUNT(*) AS c FROM inquiries WHERE status = ?', ['new'])
  const byStatus: Record<string, number> = {}
  for (const v of vehicles) byStatus[String(v.status)] = (byStatus[String(v.status)] || 0) + 1
  res.json({
    totalVehicles: vehicles.length,
    availableNow: byStatus.available || 0,
    onTripOrBooked: (byStatus.on_trip || 0) + (byStatus.booked || 0),
    maintenance: byStatus.maintenance || 0,
    newInquiries: Number(newCount?.c || 0),
    byStatus,
    recentInquiries: inquiries.map(inquiryOut),
  })
}))

// ---------- admin: vehicles ----------
const vehicleSchema = z.object({
  name: z.string().trim().min(2).max(120),
  type: z.enum(['Hatchback', 'Sedan', 'SUV', 'MUV', 'Luxury', 'Tempo Traveller']),
  seats: z.coerce.number().int().min(1).max(60),
  fuel: z.enum(['Petrol', 'Diesel', 'CNG', 'Electric', 'Hybrid']),
  transmission: z.enum(['Manual', 'Automatic']),
  ac: z.boolean().default(true),
  luggage: z.coerce.number().int().min(0).max(30).default(2),
  imageUrl: z.string().trim().max(600).default('').refine((v) => v === '' || /^https?:\/\//.test(v), 'Image must be a valid URL'),
  pricePerKm: z.coerce.number().min(0).max(10000),
  minKm: z.coerce.number().int().min(0).max(10000).default(0),
  driverAllowance: z.coerce.number().min(0).max(100000).default(0),
  extraHourRate: z.coerce.number().min(0).max(100000).default(0),
  features: z.string().trim().max(400).default(''),
  status: z.enum(['available', 'on_trip', 'booked', 'maintenance']).default('available'),
  availableFrom: z.string().max(40).default(''),
  statusNote: z.string().trim().max(200).default(''),
  active: z.boolean().default(true),
  sortOrder: z.coerce.number().int().min(0).max(999).default(0),
})
const vehicleCols = (b: z.infer<typeof vehicleSchema>) => [
  b.name, b.type, b.seats, b.fuel, b.transmission, b.ac ? 1 : 0, b.luggage, b.imageUrl,
  b.pricePerKm, b.minKm, b.driverAllowance, b.extraHourRate, b.features, b.status,
  b.status === 'available' ? '' : b.availableFrom, b.status === 'available' ? '' : b.statusNote,
  b.active ? 1 : 0, b.sortOrder,
]
app.get('/api/admin/vehicles', requireAdmin, asyncH(async (_req, res) => {
  const rows = await all('SELECT * FROM vehicles ORDER BY sort_order ASC, created_at ASC')
  res.json({ vehicles: rows.map(vehicleOut) })
}))
app.post('/api/admin/vehicles', requireAdmin, asyncH(async (req, res) => {
  const b = vehicleSchema.parse(req.body); const id = crypto.randomUUID(); const t = now()
  await run(`INSERT INTO vehicles (id, name, type, seats, fuel, transmission, ac, luggage, image_url,
    price_per_km, min_km, driver_allowance, extra_hour_rate, features, status, available_from,
    status_note, active, sort_order, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [id, ...vehicleCols(b), t, t])
  const row = await get('SELECT * FROM vehicles WHERE id = ?', [id])
  res.status(201).json({ vehicle: vehicleOut(row!) })
}))
app.put('/api/admin/vehicles/:id', requireAdmin, asyncH(async (req, res) => {
  const b = vehicleSchema.parse(req.body)
  const exists = await get('SELECT id FROM vehicles WHERE id = ?', [req.params.id])
  if (!exists) return res.status(404).json({ error: 'Vehicle not found.' })
  await run(`UPDATE vehicles SET name=?, type=?, seats=?, fuel=?, transmission=?, ac=?, luggage=?,
    image_url=?, price_per_km=?, min_km=?, driver_allowance=?, extra_hour_rate=?, features=?,
    status=?, available_from=?, status_note=?, active=?, sort_order=?, updated_at=? WHERE id=?`,
    [...vehicleCols(b), now(), req.params.id])
  const row = await get('SELECT * FROM vehicles WHERE id = ?', [req.params.id])
  res.json({ vehicle: vehicleOut(row!) })
}))
app.patch('/api/admin/vehicles/:id/status', requireAdmin, asyncH(async (req, res) => {
  const b = z.object({
    status: z.enum(['available', 'on_trip', 'booked', 'maintenance']),
    availableFrom: z.string().max(40).optional().default(''),
    statusNote: z.string().trim().max(200).optional().default(''),
  }).parse(req.body)
  const exists = await get('SELECT id FROM vehicles WHERE id = ?', [req.params.id])
  if (!exists) return res.status(404).json({ error: 'Vehicle not found.' })
  await run('UPDATE vehicles SET status=?, available_from=?, status_note=?, updated_at=? WHERE id=?',
    [b.status, b.status === 'available' ? '' : b.availableFrom,
     b.status === 'available' ? '' : b.statusNote, now(), req.params.id])
  const row = await get('SELECT * FROM vehicles WHERE id = ?', [req.params.id])
  res.json({ vehicle: vehicleOut(row!) })
}))
app.delete('/api/admin/vehicles/:id', requireAdmin, asyncH(async (req, res) => {
  const exists = await get('SELECT id FROM vehicles WHERE id = ?', [req.params.id])
  if (!exists) return res.status(404).json({ error: 'Vehicle not found.' })
  await run('DELETE FROM vehicles WHERE id = ?', [req.params.id])
  res.json({ ok: true })
}))

// ---------- admin: inquiries ----------
app.get('/api/admin/inquiries', requireAdmin, asyncH(async (req, res) => {
  const status = String(req.query.status || '')
  const rows = ['new', 'contacted', 'closed'].includes(status)
    ? await all('SELECT * FROM inquiries WHERE status = ? ORDER BY created_at DESC', [status])
    : await all('SELECT * FROM inquiries ORDER BY created_at DESC')
  const counts = await all<{ status: string; c: number }>('SELECT status, COUNT(*) AS c FROM inquiries GROUP BY status')
  const byStatus: Record<string, number> = { new: 0, contacted: 0, closed: 0 }
  for (const c of counts) byStatus[c.status] = Number(c.c)
  res.json({ inquiries: rows.map(inquiryOut), counts: byStatus })
}))
app.patch('/api/admin/inquiries/:id/status', requireAdmin, asyncH(async (req, res) => {
  const b = z.object({ status: z.enum(['new', 'contacted', 'closed']) }).parse(req.body)
  const exists = await get('SELECT id FROM inquiries WHERE id = ?', [req.params.id])
  if (!exists) return res.status(404).json({ error: 'Inquiry not found.' })
  await run('UPDATE inquiries SET status=?, updated_at=? WHERE id=?', [b.status, now(), req.params.id])
  const row = await get('SELECT * FROM inquiries WHERE id = ?', [req.params.id])
  res.json({ inquiry: inquiryOut(row!) })
}))
app.delete('/api/admin/inquiries/:id', requireAdmin, asyncH(async (req, res) => {
  const exists = await get('SELECT id FROM inquiries WHERE id = ?', [req.params.id])
  if (!exists) return res.status(404).json({ error: 'Inquiry not found.' })
  await run('DELETE FROM inquiries WHERE id = ?', [req.params.id])
  res.json({ ok: true })
}))

// ---------- admin: settings ----------
const settingsSchema = z.object({
  businessName: z.string().trim().min(1).max(80),
  phone: z.string().trim().max(30), whatsapp: z.string().trim().max(30),
  email: z.string().trim().max(120), address: z.string().trim().max(300),
  serviceArea: z.string().trim().max(300), tagline: z.string().trim().max(160),
  heroTitle: z.string().trim().max(160), heroSubtitle: z.string().trim().max(400),
})
app.put('/api/admin/settings', requireAdmin, asyncH(async (req, res) => {
  const b = settingsSchema.parse(req.body)
  await run(`UPDATE settings SET business_name=?, phone=?, whatsapp=?, email=?, address=?,
    service_area=?, tagline=?, hero_title=?, hero_subtitle=? WHERE id=?`,
    [b.businessName, b.phone, b.whatsapp.replace(/[^\d]/g, ''), b.email, b.address,
     b.serviceArea, b.tagline, b.heroTitle, b.heroSubtitle, 1])
  const s = await get('SELECT * FROM settings WHERE id = ?', [1])
  res.json({ settings: settingsOut(s!) })
}))

app.use('/api', (_req, res) => res.status(404).json({ error: 'Not found.' }))

// Serve built frontend in production (single-service hosting)
const distDir = path.join(__dirname, '..', '..', 'dist')
if (fs.existsSync(path.join(distDir, 'index.html'))) {
  app.use(express.static(distDir))
  app.get('*', (_req, res) => res.sendFile(path.join(distDir, 'index.html')))
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof z.ZodError) {
    return res.status(400).json({ error: err.issues[0]?.message || 'Please check the form.', issues: err.issues })
  }
  console.error(err)
  res.status(500).json({ error: 'Something went wrong. Please try again.' })
})

initDb()
  .then(() => app.listen(PORT, () => console.log(`[v4-cab] API on http://localhost:${PORT} (db: ${usingPostgres ? 'postgres' : 'sqlite'})`)))
  .catch((e) => { console.error('[v4-cab] failed to start', e); process.exit(1) })
