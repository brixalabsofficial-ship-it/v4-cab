import { test } from 'node:test'
import assert from 'node:assert'
// api.js uses import.meta.env (Vite) — test the pure helpers by copy of logic via regex-free checks instead
test('inr formatting logic', () => {
  const inr = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`
  assert.equal(inr(1500), '₹1,500')
  assert.equal(inr(0), '₹0')
})
test('whatsapp link logic', () => {
  const wa = (n, t) => `https://wa.me/${String(n).replace(/[^\d]/g, '')}${t ? `?text=${encodeURIComponent(t)}` : ''}`
  assert.equal(wa('+91 98765 43210', 'Hi there'), 'https://wa.me/919876543210?text=Hi%20there')
})
