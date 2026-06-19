/**
 * API Layer — System 01 Lead Analytics
 *
 * Sheet: System01 - CRM → Sheet1
 * Columns: A:Timestamp | B:Name | C:Phone | D:Service | E:City | F:Preferred Time | G:Message | H:Status
 *
 * ⚠️  PASTE YOUR APPS SCRIPT URL BELOW — replace the placeholder string
 */

const BASE_URL = import.meta.env.VITE_APPS_SCRIPT_URL// Example: 'https://script.google.com/macros/s/AKfycbx.../exec'

// ─── Request helper ───────────────────────────────────────────────────────────

async function apiFetch(endpoint) {
  const url = `${BASE_URL}?route=${endpoint}`
  const res = await fetch(url, {
    method: 'GET',
    redirect: 'follow',
  })
  if (!res.ok) throw new Error(`Network error ${res.status}`)
  const data = await res.json()
  if (data.status === 'error') throw new Error(data.message)
  return data.data ?? data
}

// ─── Public API ───────────────────────────────────────────────────────────────

export async function fetchLeads() {
  return apiFetch('leads')
}

export async function fetchStats() {
  return apiFetch('stats')
}

export async function updateLeadStatus(rowIndex, newStatus) {
  const res = await fetch(BASE_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'updateStatus', rowIndex, status: newStatus }),
  })
  if (!res.ok) throw new Error(`Update failed: ${res.statusText}`)
  const data = await res.json()
  if (data.status === 'error') throw new Error(data.message)
  return data
}

// ─── Stat + chart computations (run client-side from raw leads) ───────────────

export function computeStatsFromLeads(leads) {
  const now = new Date()
  const todayStr = now.toDateString()
  const weekAgo = new Date(now)
  weekAgo.setDate(weekAgo.getDate() - 7)

  const todayLeads = leads.filter(l => new Date(l.timestamp).toDateString() === todayStr).length
  const weekLeads  = leads.filter(l => new Date(l.timestamp) >= weekAgo).length
  const booked     = leads.filter(l => l.status === 'Booked').length
  const conversionRate = leads.length > 0 ? parseFloat(((booked / leads.length) * 100).toFixed(1)) : 0

  return { totalLeads: leads.length, todayLeads, weekLeads, conversionRate }
}

export function computeDailyTrend(leads) {
  const now = new Date()
  const days = []
  for (let i = 29; i >= 0; i--) {
    const d = new Date(now)
    d.setDate(d.getDate() - i)
    const label   = d.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })
    const dateStr = d.toDateString()
    const count   = leads.filter(l => new Date(l.timestamp).toDateString() === dateStr).length
    days.push({ date: label, leads: count })
  }
  return days
}

export function computeByService(leads) {
  const map = {}
  leads.forEach(l => { if (l.service) map[l.service] = (map[l.service] || 0) + 1 })
  return Object.entries(map).map(([service, count]) => ({ service, count })).sort((a, b) => b.count - a.count)
}

export function computeByCity(leads) {
  const map = {}
  leads.forEach(l => { if (l.city) map[l.city] = (map[l.city] || 0) + 1 })
  return Object.entries(map).map(([city, value]) => ({ city, value })).sort((a, b) => b.value - a.value)
}
