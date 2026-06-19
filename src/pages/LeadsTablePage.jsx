import React, { useState, useMemo, useCallback } from 'react'
import { Search, Download, Filter, ChevronUp, ChevronDown, ChevronsUpDown, X, AlertCircle } from 'lucide-react'
import { STATUS_CONFIG, ALL_STATUSES, formatDateTime, exportToCSV } from '../lib/utils'
import { SkeletonTable } from '../components/Skeletons'

// ─── Status badge ──────────────────────────────────────────────────────────────

function StatusBadge({ status }) {
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.New
  return (
    <span className={`badge border ${cfg.color}`}>
      {cfg.label}
    </span>
  )
}

// ─── Status update dropdown ────────────────────────────────────────────────────

function StatusDropdown({ currentStatus, rowIndex, onUpdate }) {
  const [open, setOpen] = useState(false)
  const [updating, setUpdating] = useState(false)

  const handleSelect = useCallback(async (status) => {
    if (status === currentStatus) { setOpen(false); return }
    setUpdating(true)
    try {
      await onUpdate(rowIndex, status)
    } catch (_) {
      // Error handled in hook
    } finally {
      setUpdating(false)
      setOpen(false)
    }
  }, [currentStatus, rowIndex, onUpdate])

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(o => !o)}
        disabled={updating}
        className="flex items-center gap-1.5 text-xs cursor-pointer disabled:opacity-60"
      >
        <StatusBadge status={currentStatus} />
        {updating
          ? <div className="w-3 h-3 border border-slate-500 border-t-accent rounded-full animate-spin" />
          : <ChevronDown className="w-3 h-3 text-slate-500" />
        }
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute top-full left-0 mt-1 bg-navy-800 border border-white/10 rounded-xl shadow-2xl overflow-hidden z-20 w-36">
            {ALL_STATUSES.map(s => {
              const cfg = STATUS_CONFIG[s]
              return (
                <button
                  key={s}
                  onClick={() => handleSelect(s)}
                  className={`w-full text-left px-3 py-2 text-xs flex items-center gap-2 hover:bg-white/5 transition-colors ${s === currentStatus ? 'bg-white/5' : ''}`}
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${cfg.color.includes('blue') ? 'bg-blue-400' : cfg.color.includes('amber') ? 'bg-amber-400' : cfg.color.includes('emerald') ? 'bg-emerald-400' : 'bg-red-400'}`} />
                  {cfg.label}
                </button>
              )
            })}
          </div>
        </>
      )}
    </div>
  )
}

// ─── Sort button ───────────────────────────────────────────────────────────────

function SortButton({ field, sortField, sortDir, onSort }) {
  const active = sortField === field
  return (
    <button onClick={() => onSort(field)} className="ml-1 text-slate-600 hover:text-slate-300 transition-colors">
      {!active && <ChevronsUpDown className="w-3.5 h-3.5" />}
      {active && sortDir === 'asc' && <ChevronUp className="w-3.5 h-3.5 text-accent" />}
      {active && sortDir === 'desc' && <ChevronDown className="w-3.5 h-3.5 text-accent" />}
    </button>
  )
}

// ─── Leads Table page ──────────────────────────────────────────────────────────

const PAGE_SIZE = 20

export default function LeadsTablePage({ leads, loading, onStatusUpdate }) {
  const [search, setSearch] = useState('')
  const [filterService, setFilterService] = useState('')
  const [filterStatus, setFilterStatus] = useState('')
  const [filterCity, setFilterCity] = useState('')
  const [sortField, setSortField] = useState('timestamp')
  const [sortDir, setSortDir] = useState('desc')
  const [page, setPage] = useState(1)

  // Unique filter options
  const services = useMemo(() => [...new Set(leads.map(l => l.service).filter(Boolean))].sort(), [leads])
  const cities = useMemo(() => [...new Set(leads.map(l => l.city).filter(Boolean))].sort(), [leads])

  const handleSort = useCallback((field) => {
    setSortDir(prev => sortField === field ? (prev === 'asc' ? 'desc' : 'asc') : 'desc')
    setSortField(field)
    setPage(1)
  }, [sortField])

  const hasFilters = search || filterService || filterStatus || filterCity
  const clearFilters = () => {
    setSearch(''); setFilterService(''); setFilterStatus(''); setFilterCity(''); setPage(1)
  }

  // Filter + sort
  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim()

    return leads
      .filter(l => {
        if (q && !String(l.name ?? '').toLowerCase().includes(q) && !String(l.phone ?? '').includes(q) && !String(l.city ?? '').toLowerCase().includes(q)) return false
        if (filterService && l.service !== filterService) return false
        if (filterStatus && l.status !== filterStatus) return false
        if (filterCity && l.city !== filterCity) return false
        return true
      })
      .sort((a, b) => {
        let va = a[sortField] ?? ''
        let vb = b[sortField] ?? ''
        if (sortField === 'timestamp') {
          va = new Date(va); vb = new Date(vb)
          return sortDir === 'asc' ? va - vb : vb - va
        }
        va = va.toString().toLowerCase(); vb = vb.toString().toLowerCase()
        return sortDir === 'asc' ? va.localeCompare(vb) : vb.localeCompare(va)
      })
  }, [leads, search, filterService, filterStatus, filterCity, sortField, sortDir])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  const handleExport = () => {
    const filename = `leads-${new Date().toISOString().split('T')[0]}.csv`
    exportToCSV(filtered, filename)
  }

  if (loading) return <div className="p-6"><SkeletonTable /></div>

  return (
    <div className="p-6 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="section-header">All Leads</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {filtered.length === leads.length
              ? `${leads.length} total leads`
              : `${filtered.length} of ${leads.length} leads`
            }
          </p>
        </div>
        <button onClick={handleExport} className="btn-primary" disabled={!filtered.length}>
          <Download className="w-4 h-4" />
          Export CSV
        </button>
      </div>

      {/* Filters */}
      <div className="card p-4">
        <div className="flex flex-wrap gap-3 items-center">
          {/* Search */}
          <div className="relative flex-1 min-w-48">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 pointer-events-none" />
            <input
              type="text"
              placeholder="Search name, phone, city…"
              value={search}
              onChange={e => { setSearch(e.target.value); setPage(1) }}
              className="input-field pl-9 w-full"
            />
          </div>

          {/* Service filter */}
          <select
            value={filterService}
            onChange={e => { setFilterService(e.target.value); setPage(1) }}
            className="select-field min-w-36"
          >
            <option value="">All Services</option>
            {services.map(s => <option key={s} value={s}>{s}</option>)}
          </select>

          {/* Status filter */}
          <select
            value={filterStatus}
            onChange={e => { setFilterStatus(e.target.value); setPage(1) }}
            className="select-field min-w-32"
          >
            <option value="">All Statuses</option>
            {ALL_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
          </select>

          {/* City filter */}
          <select
            value={filterCity}
            onChange={e => { setFilterCity(e.target.value); setPage(1) }}
            className="select-field min-w-36"
          >
            <option value="">All Cities</option>
            {cities.map(c => <option key={c} value={c}>{c}</option>)}
          </select>

          {/* Clear filters */}
          {hasFilters && (
            <button onClick={clearFilters} className="btn-ghost text-xs">
              <X className="w-3.5 h-3.5" />
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        {paginated.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center mb-4">
              <AlertCircle className="w-6 h-6 text-slate-600" />
            </div>
            <p className="text-sm font-medium text-slate-400">No leads found</p>
            <p className="text-xs text-slate-600 mt-1">
              {hasFilters ? 'Try adjusting your search or filters' : 'Leads will appear here as they come in'}
            </p>
            {hasFilters && (
              <button onClick={clearFilters} className="btn-ghost mt-4 text-xs">
                Clear all filters
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px]">
              <thead>
                <tr className="border-b border-white/5">
                  {[
                    { key: 'timestamp', label: 'Date & Time', sortable: true },
                    { key: 'name',      label: 'Name',        sortable: true },
                    { key: 'phone',     label: 'Phone',       sortable: false },
                    { key: 'service',   label: 'Service',     sortable: true },
                    { key: 'city',      label: 'City',        sortable: true },
                    { key: 'preferredTime', label: 'Pref. Time', sortable: false },
                    { key: 'status',    label: 'Status',      sortable: true },
                  ].map(({ key, label, sortable }) => (
                    <th key={key} className="text-left px-4 py-3">
                      <div className="flex items-center">
                        <span className="label-text">{label}</span>
                        {sortable && (
                          <SortButton
                            field={key}
                            sortField={sortField}
                            sortDir={sortDir}
                            onSort={handleSort}
                          />
                        )}
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {paginated.map((lead) => (
                  <tr key={lead.rowIndex} className="table-row">
                    <td className="px-4 py-3.5 text-xs text-slate-400 font-mono whitespace-nowrap">
                      {formatDateTime(lead.timestamp)}
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="text-sm font-medium text-slate-200 whitespace-nowrap">{lead.name || '—'}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <a
                        href={`tel:${lead.phone}`}
                        className="text-sm text-slate-400 hover:text-accent transition-colors font-mono whitespace-nowrap"
                      >
                        {lead.phone || '—'}
                      </a>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="text-sm text-slate-300 whitespace-nowrap">{lead.service || '—'}</span>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="text-sm text-slate-400 whitespace-nowrap">{lead.city || '—'}</span>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="text-xs text-slate-500">{lead.preferredTime || '—'}</span>
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusDropdown
                        currentStatus={lead.status || 'New'}
                        rowIndex={lead.rowIndex}
                        onUpdate={onStatusUpdate}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-white/5">
            <p className="text-xs text-slate-500">
              Page {page} of {totalPages} · {filtered.length} results
            </p>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                className="btn-ghost text-xs py-1.5 px-3 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Previous
              </button>
              {/* Page numbers */}
              <div className="flex gap-1">
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  let p
                  if (totalPages <= 5) p = i + 1
                  else if (page <= 3) p = i + 1
                  else if (page >= totalPages - 2) p = totalPages - 4 + i
                  else p = page - 2 + i
                  return (
                    <button
                      key={p}
                      onClick={() => setPage(p)}
                      className={`w-8 h-8 rounded-lg text-xs font-medium transition-all ${
                        p === page ? 'bg-accent text-white' : 'text-slate-500 hover:bg-white/5 hover:text-slate-300'
                      }`}
                    >
                      {p}
                    </button>
                  )
                })}
              </div>
              <button
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="btn-ghost text-xs py-1.5 px-3 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
