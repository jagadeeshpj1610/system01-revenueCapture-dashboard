import React from 'react'
import { LayoutDashboard, TableProperties, RefreshCw } from 'lucide-react'
import { formatRelativeTime } from '../lib/utils'

const NAV_ITEMS = [
  { id: 'overview',   label: 'Overview',    icon: LayoutDashboard },
  { id: 'leads',      label: 'Leads Table', icon: TableProperties },
]

export default function Sidebar({ activePage, onNavigate, lastRefreshed, onRefresh, loading }) {
  return (
    <aside className="w-60 shrink-0 bg-navy-900 border-r border-white/5 flex flex-col h-full">
      {/* Brand */}
      <div className="px-5 py-5 border-b border-white/5">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center shrink-0 shadow-glow">
            <svg viewBox="0 0 24 24" className="w-4.5 h-4.5" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
            </svg>
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-100 leading-none">System 01</p>
            <p className="text-xs text-slate-500 mt-0.5">Lead Analytics</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-0.5">
        <p className="label-text px-3 mb-3">Navigation</p>
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => onNavigate(id)}
            className={`sidebar-link w-full text-left ${
              activePage === id ? 'sidebar-link-active' : 'sidebar-link-inactive'
            }`}
          >
            <Icon className="w-4 h-4 shrink-0" />
            <span>{label}</span>
          </button>
        ))}
      </nav>

      {/* Footer */}
      <div className="px-3 py-4 border-t border-white/5 space-y-3">
        {/* Refresh */}
        <div className="px-3 space-y-2">
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-emerald-400 pulse-dot" />
            <span className="text-xs text-slate-500">Live data</span>
          </div>

          {lastRefreshed && (
            <p className="text-xs text-slate-600">
              Updated {formatRelativeTime(lastRefreshed)}
            </p>
          )}

          <button
            onClick={onRefresh}
            disabled={loading}
            className="btn-ghost w-full justify-center text-xs py-1.5 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <RefreshCw className={`w-3 h-3 ${loading ? 'animate-spin' : ''}`} />
            {loading ? 'Refreshing…' : 'Refresh'}
          </button>
        </div>
      </div>
    </aside>
  )
}
