import React from 'react'

export default function StatCard({ label, value, sub, icon: Icon, trend, color = 'blue' }) {
  const colorMap = {
    blue:   { icon: 'bg-blue-500/15 text-blue-400',    glow: 'border-blue-500/15' },
    green:  { icon: 'bg-emerald-500/15 text-emerald-400', glow: 'border-emerald-500/15' },
    amber:  { icon: 'bg-amber-500/15 text-amber-400',  glow: 'border-amber-500/15' },
    purple: { icon: 'bg-violet-500/15 text-violet-400', glow: 'border-violet-500/15' },
  }
  const c = colorMap[color] || colorMap.blue

  return (
    <div className={`stat-card border ${c.glow}`}>
      <div className="flex items-start justify-between">
        <p className="label-text">{label}</p>
        {Icon && (
          <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${c.icon}`}>
            <Icon className="w-4 h-4" />
          </div>
        )}
      </div>

      <div>
        <p className="text-3xl font-bold text-slate-100 tracking-tight font-mono">
          {value}
        </p>
      </div>

      {sub && (
        <p className="text-xs text-slate-500 mt-0.5">{sub}</p>
      )}
    </div>
  )
}
