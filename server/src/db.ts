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
       'V4 Cab, Main Road (update in Admin → Settings)', 'Calicut & nearby areas (update in Admin)',
       'Your ride, one call away', 'Book a cab in one call',
       'See available vehicles and clear per-km prices. Call or WhatsApp — no sign-up, no waiting.'],
    )
  }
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
    ['Maruti Swift', 'Hatchback', 4, 'Petrol', 'Manual', 1, 2, IMG('photo-1549317661-bd32c8ce0db2'), 14, 80, 300, 150, 'AC, Music system, Fastag', 'available', '', '', 1, 1],
    ['Maruti Swift Dzire', 'Sedan', 4, 'Diesel', 'Manual', 1, 3, IMG('photo-1552519507-da3b142c6e3d'), 16, 100, 350, 150, 'AC, Extra legroom, Fastag', 'available', '', '', 1, 2],
    ['Hyundai Aura', 'Sedan', 4, 'CNG', 'Manual', 1, 3, IMG('photo-1494976388531-d1058494cdd8'), 15, 100, 350, 150, 'AC, Budget friendly', 'on_trip', inHours(5), 'Back by evening', 1, 3],
    ['Maruti Ertiga', 'MUV', 6, 'Petrol', 'Manual', 1, 4, IMG('photo-1568605117036-5fe5e7bab0b7'), 18, 120, 400, 200, 'AC, 6 seats, Family trips', 'available', '', '', 1, 4],
    ['Toyota Innova Crysta', 'SUV', 7, 'Diesel', 'Automatic', 1, 5, IMG('photo-1533473359331-0135ef1b58bf'), 24, 150, 500, 300, 'AC, Captain seats, Premium', 'booked', inHours(26), 'Booked for a wedding trip', 1, 5],
    ['Tempo Traveller 12-Seater', 'Tempo Traveller', 12, 'Diesel', 'Manual', 1, 10, IMG('photo-1464219789935-c2d9d9aba644'), 26, 150, 600, 300, 'AC, Pushback seats, Group tours', 'available', '', '', 1, 6],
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
