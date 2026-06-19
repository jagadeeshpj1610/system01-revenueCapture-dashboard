/**
 * Format a date string to a readable format
 */
export function formatDate(dateStr) {
  if (!dateStr) return '—'
  const d = new Date(dateStr)
  if (isNaN(d)) return dateStr
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
}

export function formatDateTime(dateStr) {
  if (!dateStr) return '—'
  const d = new Date(dateStr)
  if (isNaN(d)) return dateStr
  return d.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  })
}

export function formatRelativeTime(dateStr) {
  if (!dateStr) return '—'
  const d = new Date(dateStr)
  const now = new Date()
  const diff = now - d
  const mins = Math.floor(diff / 60000)
  const hours = Math.floor(diff / 3600000)
  const days = Math.floor(diff / 86400000)

  if (mins < 1) return 'Just now'
  if (mins < 60) return `${mins}m ago`
  if (hours < 24) return `${hours}h ago`
  if (days === 1) return 'Yesterday'
  if (days < 7) return `${days}d ago`
  return formatDate(dateStr)
}

/**
 * Export an array of objects to CSV and trigger download
 */
export function exportToCSV(rows, filename = 'leads-export.csv') {
  if (!rows.length) return

  const headers = ['Timestamp', 'Name', 'Phone', 'Service', 'City', 'Preferred Time', 'Message', 'Status']
  const keys = ['timestamp', 'name', 'phone', 'service', 'city', 'preferredTime', 'message', 'status']

  const lines = [
    headers.join(','),
    ...rows.map(row =>
      keys.map(k => `"${(row[k] ?? '').toString().replace(/"/g, '""')}"`).join(',')
    ),
  ]

  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

/**
 * Status configuration
 */
export const STATUS_CONFIG = {
  New:        { label: 'New',        color: 'bg-blue-500/15 text-blue-400 border-blue-500/25' },
  Contacted:  { label: 'Contacted',  color: 'bg-amber-500/15 text-amber-400 border-amber-500/25' },
  Booked:     { label: 'Booked',     color: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/25' },
  Lost:       { label: 'Lost',       color: 'bg-red-500/15 text-red-400 border-red-500/25' },
}

export const ALL_STATUSES = Object.keys(STATUS_CONFIG)

/**
 * Chart colors
 */
export const CHART_COLORS = [
  '#2563eb', '#3b82f6', '#60a5fa', '#93c5fd',
  '#1d4ed8', '#818cf8', '#a78bfa', '#34d399',
]

export const PIE_COLORS = [
  '#2563eb', '#3b82f6', '#60a5fa', '#93c5fd',
  '#1d4ed8', '#818cf8', '#a78bfa',
]
