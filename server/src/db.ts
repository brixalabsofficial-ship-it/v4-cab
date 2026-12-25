// Lightweight dual-driver DB layer.
// Local dev: SQLite file via Node's built-in node:sqlite (zero setup, no native build).
// Production: Postgres (Neon free tier) when DATABASE_URL is set.
// All SQL is written once with `?` placeholders and plain types
// (TEXT / INTEGER / REAL, booleans as 0/1, ISO strings for dates)
// so the exact same queries run on both engines. No ORM.
import { DatabaseSync } from 'node:sqlite'
import pg from 'pg'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
export const usingPostgres = Boolean(process.env.DATABASE_URL)

let sqlite: DatabaseSync | null = null
let pool: pg.Pool | null = null

if (usingPostgres) {
  pool = new pg.Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.DATABASE_URL?.includes('sslmode=disable') ? false : { rejectUnauthorized: false },
    max: 5,
  })
} else {
  const dataDir = path.join(__dirname, '..', 'data')
  fs.mkdirSync(dataDir, { recursive: true })
  sqlite = new DatabaseSync(path.join(dataDir, 'v4cab.db'))
  sqlite.exec('PRAGMA journal_mode = WAL')
}

function coerce(v: unknown): unknown {
  if (v === undefined) return null
  if (typeof v === 'boolean') return v ? 1 : 0
  return v
}

function toPg(sql: string): string {
  let i = 0
  return sql.replace(/\?/g, () => `$${++i}`)
}

export async function run(sql: string, params: unknown[] = []): Promise<void> {
  if (pool) { await pool.query(toPg(sql), params as never[]); return }
  sqlite!.prepare(sql).run(...(params.map(coerce) as never[]))
}
export async function get<T = Record<string, unknown>>(sql: string, params: unknown[] = []): Promise<T | undefined> {
  if (pool) { const r = await pool.query(toPg(sql), params as never[]); return r.rows[0] as T | undefined }
  return sqlite!.prepare(sql).get(...(params.map(coerce) as never[])) as T | undefined
}
export async function all<T = Record<string, unknown>>(sql: string, params: unknown[] = []): Promise<T[]> {
  if (pool) { const r = await pool.query(toPg(sql), params as never[]); return r.rows as T[] }
  return sqlite!.prepare(sql).all(...(params.map(coerce) as never[])) as T[]
}

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS vehicles (
    id TEXT PRIMARY KEY, name TEXT NOT NULL, type TEXT NOT NULL,
    seats INTEGER NOT NULL DEFAULT 4, fuel TEXT NOT NULL DEFAULT 'Petrol',
    transmission TEXT NOT NULL DEFAULT 'Manual', ac INTEGER NOT NULL DEFAULT 1,
    luggage INTEGER NOT NULL DEFAULT 2, image_url TEXT NOT NULL DEFAULT '',
    price_per_km REAL NOT NULL DEFAULT 0, min_km INTEGER NOT NULL DEFAULT 0,
    driver_allowance REAL NOT NULL DEFAULT 0, extra_hour_rate REAL NOT NULL DEFAULT 0,
    features TEXT NOT NULL DEFAULT '', status TEXT NOT NULL DEFAULT 'available',
    available_from TEXT NOT NULL DEFAULT '', status_note TEXT NOT NULL DEFAULT '',
    active INTEGER NOT NULL DEFAULT 1, sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL, updated_at TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS inquiries (
    id TEXT PRIMARY KEY, vehicle_id TEXT NOT NULL DEFAULT '', vehicle_name TEXT NOT NULL DEFAULT '',
    name TEXT NOT NULL, phone TEXT NOT NULL, pickup TEXT NOT NULL DEFAULT '',
    drop_location TEXT NOT NULL DEFAULT '', travel_at TEXT NOT NULL DEFAULT '',
    passengers INTEGER NOT NULL DEFAULT 1, note TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'new', created_at TEXT NOT NULL, updated_at TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS settings (
    id INTEGER PRIMARY KEY, business_name TEXT NOT NULL DEFAULT 'V4 Cab',
    phone TEXT NOT NULL DEFAULT '', whatsapp TEXT NOT NULL DEFAULT '',
    email TEXT NOT NULL DEFAULT '', address TEXT NOT NULL DEFAULT '',
    service_area TEXT NOT NULL DEFAULT '', tagline TEXT NOT NULL DEFAULT '',
    hero_title TEXT NOT NULL DEFAULT '', hero_subtitle TEXT NOT NULL DEFAULT '')`,
]

export async function initDb(): Promise<void> {
  for (const stmt of SCHEMA) await run(stmt)
  const existing = await get('SELECT id FROM settings WHERE id = ?', [1])
  if (!existing) {
    await run(
      `INSERT INTO settings (id, business_name, phone, whatsapp, email, address, service_area, tagline, hero_title, hero_subtitle)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [1, 'V4 Cab', '+91 90000 00000', '919000000000', 'hello@v4cab.example',
       'Calicut, Kerala (update in Admin → Settings)', 'Calicut International Airport & Calicut city',
       'Self-drive rental cars, delivered to you', 'Your rental car, delivered to you.',
       'Landing at Calicut Airport? We bring the car to you, hand over the key, and you drive. Per-day prices, no sign-up.'],
    )
  }

  // Rental rework (2026-12-25): existing demo rows priced per-km become per-day rentals.
  const rentalSeed: [string, number, number, number, number][] = [
    ['Maruti Swift', 1500, 200, 5000, 10], ['Maruti Swift Dzire', 1800, 200, 5000, 10],
    ['Hyundai Aura', 1600, 200, 5000, 10], ['Maruti Ertiga', 2500, 250, 8000, 12],
    ['Toyota Innova Crysta', 4500, 250, 15000, 18],
  ]
  for (const [name, price, km, deposit, extra] of rentalSeed) {
    await run('UPDATE vehicles SET price_per_km=?, min_km=?, driver_allowance=?, extra_hour_rate=? WHERE name=? AND price_per_km < 100',
      [price, km, deposit, extra, name])
  }
  await run(`UPDATE vehicles SET name='Mahindra Thar', type='SUV', seats=4, luggage=2,
    price_per_km=3000, min_km=250, driver_allowance=10000, extra_hour_rate=15,
    features='AC, 4x4, Weekend drives' WHERE name LIKE 'Tempo Traveller%' AND price_per_km < 100`)
  await run(`UPDATE settings SET tagline='Self-drive rental cars, delivered to you',
    hero_title='Your rental car, delivered to you.',
    hero_subtitle='Landing at Calicut Airport? We bring the car to you, hand over the key, and you drive. Per-day prices, no sign-up.',
    service_area='Calicut International Airport & Calicut city'
    WHERE id=1 AND hero_title='Book a cab in one call'`)
  if (process.env.SEED_DEMO_DATA !== 'false') await seedDemo()
}

const now = () => new Date().toISOString()
const IMG = (id: string) => `https://images.unsplash.com/${id}?w=900&q=80&auto=format&fit=crop`

async function seedDemo(): Promise<void> {
  const row = await get<{ c: number }>('SELECT COUNT(*) AS c FROM vehicles')
  if (row && Number(row.c) > 0) return
  const t = now()
  const inHours = (h: number) => new Date(Date.now() + h * 3600_000).toISOString()
  const vehicles: unknown[][] = [
    ['Maruti Swift', 'Hatchback', 5, 'Petrol', 'Manual', 1, 2, IMG('photo-1549317661-bd32c8ce0db2'), 1500, 200, 5000, 10, 'AC, Music system, Fastag', 'available', '', '', 1, 1],
    ['Maruti Swift Dzire', 'Sedan', 5, 'Diesel', 'Manual', 1, 3, IMG('photo-1552519507-da3b142c6e3d'), 1800, 200, 5000, 10, 'AC, Extra legroom, Fastag', 'available', '', '', 1, 2],
    ['Hyundai Aura', 'Sedan', 5, 'CNG', 'Manual', 1, 3, IMG('photo-1494976388531-d1058494cdd8'), 1600, 200, 5000, 10, 'AC, Budget friendly', 'on_trip', inHours(30), 'Rented till tomorrow', 1, 3],
    ['Maruti Ertiga', 'MUV', 7, 'Petrol', 'Manual', 1, 4, IMG('photo-1568605117036-5fe5e7bab0b7'), 2500, 250, 8000, 12, 'AC, 7 seats, Family trips', 'available', '', '', 1, 4],
    ['Toyota Innova Crysta', 'SUV', 7, 'Diesel', 'Automatic', 1, 5, IMG('photo-1533473359331-0135ef1b58bf'), 4500, 250, 15000, 18, 'AC, Captain seats, Premium', 'booked', inHours(50), 'Booked for two days', 1, 5],
    ['Mahindra Thar', 'SUV', 4, 'Diesel', 'Manual', 1, 2, IMG('photo-1464219789935-c2d9d9aba644'), 3000, 250, 10000, 15, 'AC, 4x4, Weekend drives', 'available', '', '', 1, 6],
  ]
  for (const v of vehicles) {
    await run(
      `INSERT INTO vehicles (id, name, type, seats, fuel, transmission, ac, luggage, image_url,
        price_per_km, min_km, driver_allowance, extra_hour_rate, features, status, available_from,
        status_note, active, sort_order, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [crypto.randomUUID(), ...v, t, t],
    )
  }
  console.log('[v4-cab] seeded 6 demo vehicles')
}
