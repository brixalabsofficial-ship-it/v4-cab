// Smoke test against a RUNNING server:  npm run smoke
// Env: API_BASE (default http://localhost:4100), ADMIN_USERNAME/EMAIL/PASSWORD
const BASE = process.env.API_BASE || 'http://localhost:4100'
const USER = process.env.ADMIN_USERNAME || 'admin'
const EMAIL = process.env.ADMIN_EMAIL || 'admin@v4cab.in'
const PASS = process.env.ADMIN_PASSWORD || 'ChangeMe@123'
let passed = 0, failed = 0, cookie = ''
function check(name, cond, extra = '') {
  if (cond) { passed++; console.log(`  PASS ${name}`) }
  else { failed++; console.log(`  FAIL ${name} ${extra}`) }
}
async function req(path, opts = {}) {
  const res = await fetch(BASE + path, {
    ...opts,
    headers: { 'Content-Type': 'application/json', ...(cookie ? { Cookie: cookie } : {}), ...(opts.headers || {}) },
  })
  const setCookie = res.headers.get('set-cookie')
  if (setCookie) cookie = setCookie.split(';')[0]
  const data = await res.json().catch(() => ({}))
  return { status: res.status, data }
}
const post = (p, b) => req(p, { method: 'POST', body: JSON.stringify(b) })

console.log(`Smoke testing ${BASE}`)
let r = await req('/api/health'); check('health', r.status === 200 && r.data.ok)
r = await req('/health'); check('health alias /health', r.status === 200)
r = await req('/api/vehicles'); check('public vehicles list', r.status === 200 && Array.isArray(r.data.vehicles) && r.data.vehicles.length >= 1, JSON.stringify(r.data).slice(0, 120))
r = await req('/api/settings'); check('public settings', r.status === 200 && Boolean(r.data.settings?.businessName))
r = await req('/api/admin/vehicles'); check('unauthenticated admin rejected', r.status === 401)
r = await post('/api/admin/login', { identifier: USER, password: 'wrong-password' })
check('wrong password rejected', r.status === 401)
r = await post('/api/admin/login', { identifier: USER, password: PASS })
check('login with username', r.status === 200 && Boolean(cookie))
r = await req('/api/admin/me'); check('admin session valid', r.status === 200)
await post('/api/admin/logout', {}); cookie = ''
r = await post('/api/admin/login', { identifier: EMAIL, password: PASS })
check('login with email', r.status === 200 && Boolean(cookie))
r = await req('/api/admin/dashboard'); check('dashboard KPIs', r.status === 200 && typeof r.data.totalVehicles === 'number')

// Vehicle CRUD + availability toggle
r = await post('/api/admin/vehicles', {
  name: 'Smoke Test Car', type: 'Sedan', seats: 4, fuel: 'Petrol', transmission: 'Manual', ac: true,
  luggage: 2, imageUrl: '', pricePerKm: 15, minKm: 80, driverAllowance: 300, extraHourRate: 100,
  features: 'AC', status: 'available', availableFrom: '', statusNote: '', active: true, sortOrder: 99,
})
check('vehicle create', r.status === 201 && r.data.vehicle?.name === 'Smoke Test Car')
const vid = r.data.vehicle.id
r = await req(`/api/admin/vehicles/${vid}/status`, { method: 'PATCH', body: JSON.stringify({ status: 'on_trip', availableFrom: new Date(Date.now() + 3600e3).toISOString(), statusNote: 'smoke' }) })
check('availability toggle to on_trip', r.status === 200 && r.data.vehicle.status === 'on_trip' && Boolean(r.data.vehicle.availableFrom))
r = await req('/api/vehicles'); check('public sees toggled status', r.data.vehicles.some((v) => v.id === vid && v.status === 'on_trip'))
r = await req(`/api/admin/vehicles/${vid}`, { method: 'PUT', body: JSON.stringify({
  name: 'Smoke Test Car 2', type: 'SUV', seats: 6, fuel: 'Diesel', transmission: 'Automatic', ac: true,
  luggage: 3, imageUrl: '', pricePerKm: 20, minKm: 100, driverAllowance: 400, extraHourRate: 200,
  features: 'AC', status: 'available', availableFrom: '', statusNote: '', active: false, sortOrder: 99 }) })
check('vehicle update + hide', r.status === 200 && r.data.vehicle.active === false)
r = await req('/api/vehicles'); check('hidden vehicle not public', !r.data.vehicles.some((v) => v.id === vid))
r = await req('/api/admin/vehicles', { method: 'POST', body: JSON.stringify({ name: 'X' }) })
check('invalid vehicle rejected', r.status === 400)

// Inquiry lifecycle
r = await post('/api/inquiries', { vehicleId: vid, vehicleName: 'Smoke Test Car', name: 'Smoke Tester', phone: '9876543210', pickup: 'Calicut', drop: 'Wayanad', passengers: 2, note: 'smoke' })
check('inquiry create', r.status === 201 && Boolean(r.data.id))
const iid = r.data.id
r = await post('/api/inquiries', { name: 'Bad', phone: '123' })
check('invalid phone rejected', r.status === 400)
r = await req('/api/admin/inquiries?status=new')
check('inquiry listed as new', r.status === 200 && r.data.inquiries.some((i) => i.id === iid))
r = await req(`/api/admin/inquiries/${iid}/status`, { method: 'PATCH', body: JSON.stringify({ status: 'contacted' }) })
check('inquiry status update', r.status === 200 && r.data.inquiry.status === 'contacted')

// Settings round-trip (restored after)
const before = (await req('/api/settings')).data.settings
r = await req('/api/admin/settings', { method: 'PUT', body: JSON.stringify({ ...before, tagline: 'Smoke tagline' }) })
check('settings update', r.status === 200 && r.data.settings.tagline === 'Smoke tagline')
r = await req('/api/settings'); check('public settings reflect update', r.data.settings.tagline === 'Smoke tagline')
await req('/api/admin/settings', { method: 'PUT', body: JSON.stringify(before) })

// Cleanup
r = await req(`/api/admin/inquiries/${iid}`, { method: 'DELETE' }); check('inquiry delete', r.status === 200)
r = await req(`/api/admin/vehicles/${vid}`, { method: 'DELETE' }); check('vehicle delete', r.status === 200)
r = await req('/api/admin/vehicles'); check('cleanup complete', !r.data.vehicles.some((v) => v.id === vid))

console.log(`\n${passed} passed, ${failed} failed`)
process.exit(failed ? 1 : 0)
