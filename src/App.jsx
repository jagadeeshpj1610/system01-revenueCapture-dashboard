import React, { useState } from 'react'
import { AlertCircle, RefreshCw } from 'lucide-react'
import Sidebar from './components/Sidebar'
import OverviewPage from './pages/OverviewPage'
import LeadsTablePage from './pages/LeadsTablePage'
import { useLeadData } from './hooks/useLeadData'

function ErrorBanner({ message, onRetry }) {
  return (
    <div className="mx-6 mt-6 flex items-start gap-3 bg-red-500/10 border border-red-500/20 rounded-xl p-4">
      <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-red-400">Failed to load data</p>
        <p className="text-xs text-red-400/70 mt-0.5">{message}</p>
      </div>
      <button onClick={onRetry} className="btn-ghost text-xs text-red-400 hover:text-red-300 shrink-0">
        <RefreshCw className="w-3.5 h-3.5" />
        Retry
      </button>
    </div>
  )
}

export default function App() {
  const [activePage, setActivePage] = useState('overview')
  const [sidebarOpen, setSidebarOpen] = useState(true)

  const {
    leads,
    stats,
    loading,
    error,
    lastRefreshed,
    refresh,
    updateLeadStatus,
    charts,
  } = useLeadData()

  return (
    <div className="flex h-screen overflow-hidden bg-navy-950">

      {/* Sidebar */}
      <Sidebar
        activePage={activePage}
        onNavigate={setActivePage}
        lastRefreshed={lastRefreshed}
        onRefresh={refresh}
        loading={loading}
      />

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">

        {/* Top bar */}
        <header className="shrink-0 h-14 bg-navy-900/50 border-b border-white/5 flex items-center justify-between px-6 backdrop-blur-sm">
          <div>
            <h1 className="text-sm font-semibold text-slate-200">
              {activePage === 'overview' ? 'Overview' : 'Leads Table'}
            </h1>
          </div>
          <div className="flex items-center gap-4">
            {loading && (
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <div className="w-3.5 h-3.5 border border-accent border-t-transparent rounded-full animate-spin" />
                Loading…
              </div>
            )}
            <div className="flex items-center gap-2 text-xs text-slate-600">
              <span className="font-mono">{new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
            </div>
          </div>
        </header>

        {/* Error */}
        {error && <ErrorBanner message={error} onRetry={refresh} />}

        {/* Page content */}
        <main className="flex-1 overflow-y-auto">
          {activePage === 'overview' && (
            <OverviewPage
              stats={stats}
              charts={charts}
              loading={loading}
            />
          )}
          {activePage === 'leads' && (
            <LeadsTablePage
              leads={leads}
              loading={loading}
              onStatusUpdate={updateLeadStatus}
            />
          )}
        </main>
      </div>
    </div>
  )
}
