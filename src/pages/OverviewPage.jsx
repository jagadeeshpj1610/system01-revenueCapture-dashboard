import React, { useState } from 'react'
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts'
import { Users, Calendar, CalendarDays, TrendingUp } from 'lucide-react'
import StatCard from '../components/StatCard'
import { SkeletonCard, SkeletonChart } from '../components/Skeletons'
import { CHART_COLORS, PIE_COLORS } from '../lib/utils'

// ─── Custom tooltip ───────────────────────────────────────────────────────────

function ChartTooltip({ active, payload, label, valueLabel = 'Leads' }) {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-navy-800 border border-white/10 rounded-xl px-4 py-3 shadow-xl">
      <p className="text-xs text-slate-400 mb-1.5">{label}</p>
      {payload.map((p, i) => (
        <p key={i} className="text-sm font-semibold" style={{ color: p.color || '#2563eb' }}>
          {p.name || valueLabel}: {p.value}
        </p>
      ))}
    </div>
  )
}

// ─── Custom pie label ─────────────────────────────────────────────────────────

function PieLabel({ cx, cy, midAngle, innerRadius, outerRadius, percent, name }) {
  if (percent < 0.05) return null
  const RADIAN = Math.PI / 180
  const radius = innerRadius + (outerRadius - innerRadius) * 0.6
  const x = cx + radius * Math.cos(-midAngle * RADIAN)
  const y = cy + radius * Math.sin(-midAngle * RADIAN)
  return (
    <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central" fontSize={11} fontWeight={600}>
      {`${(percent * 100).toFixed(0)}%`}
    </text>
  )
}

// ─── Empty state ──────────────────────────────────────────────────────────────

function ChartEmpty({ message = 'No data yet' }) {
  return (
    <div className="flex flex-col items-center justify-center h-48 text-center">
      <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center mb-3">
        <TrendingUp className="w-5 h-5 text-slate-600" />
      </div>
      <p className="text-sm text-slate-500">{message}</p>
      <p className="text-xs text-slate-600 mt-1">Data will appear once leads come in</p>
    </div>
  )
}

// ─── Overview page ────────────────────────────────────────────────────────────

export default function OverviewPage({ stats, charts, loading }) {
  const { dailyTrend, byService, byCity } = charts

  // Show only last 14 days of trend labels to keep chart clean
  const trendData = dailyTrend.filter((_, i) => i >= dailyTrend.length - 14 || i % 3 === 0)

  if (loading) {
    return (
      <div className="p-6 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
        <SkeletonChart height={280} />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <SkeletonChart height={280} />
          <SkeletonChart height={280} />
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6">

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          label="Total Leads"
          value={stats?.totalLeads ?? 0}
          sub="All time"
          icon={Users}
          color="blue"
        />
        <StatCard
          label="Today's Leads"
          value={stats?.todayLeads ?? 0}
          sub={new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'short' })}
          icon={Calendar}
          color="green"
        />
        <StatCard
          label="This Week"
          value={stats?.weekLeads ?? 0}
          sub="Last 7 days"
          icon={CalendarDays}
          color="amber"
        />
        <StatCard
          label="Conversion Rate"
          value={`${stats?.conversionRate ?? 0}%`}
          sub="Leads → Booked"
          icon={TrendingUp}
          color="purple"
        />
      </div>

      {/* Daily trend */}
      <div className="card p-5">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h3 className="section-header">Daily Lead Trend</h3>
            <p className="text-xs text-slate-500 mt-0.5">Inbound leads over the last 30 days</p>
          </div>
        </div>

        {dailyTrend.every(d => d.leads === 0) ? (
          <ChartEmpty message="No leads in the last 30 days" />
        ) : (
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={dailyTrend} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="date"
                tick={{ fontSize: 11, fill: '#64748b' }}
                tickLine={false}
                axisLine={false}
                interval={4}
              />
              <YAxis
                tick={{ fontSize: 11, fill: '#64748b' }}
                tickLine={false}
                axisLine={false}
                allowDecimals={false}
              />
              <Tooltip content={<ChartTooltip valueLabel="Leads" />} />
              <Line
                type="monotone"
                dataKey="leads"
                stroke="#2563eb"
                strokeWidth={2.5}
                dot={false}
                activeDot={{ r: 5, strokeWidth: 0, fill: '#2563eb' }}
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Bottom charts: Service + City */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">

        {/* Bar: Leads by Service */}
        <div className="card p-5 lg:col-span-3">
          <div className="mb-5">
            <h3 className="section-header">Leads by Service</h3>
            <p className="text-xs text-slate-500 mt-0.5">Which services are most requested</p>
          </div>

          {!byService.length ? (
            <ChartEmpty />
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={byService} layout="vertical" margin={{ top: 0, right: 10, left: 10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11, fill: '#64748b' }} tickLine={false} axisLine={false} allowDecimals={false} />
                <YAxis
                  type="category"
                  dataKey="service"
                  tick={{ fontSize: 11, fill: '#94a3b8' }}
                  tickLine={false}
                  axisLine={false}
                  width={95}
                />
                <Tooltip content={<ChartTooltip valueLabel="Leads" />} />
                <Bar dataKey="count" radius={[0, 4, 4, 0]} maxBarSize={22}>
                  {byService.map((_, i) => (
                    <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Pie: Leads by City */}
        <div className="card p-5 lg:col-span-2">
          <div className="mb-5">
            <h3 className="section-header">Leads by City</h3>
            <p className="text-xs text-slate-500 mt-0.5">Geographic distribution</p>
          </div>

          {!byCity.length ? (
            <ChartEmpty />
          ) : (
            <>
              <ResponsiveContainer width="100%" height={180}>
                <PieChart>
                  <Pie
                    data={byCity}
                    dataKey="value"
                    nameKey="city"
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    innerRadius={40}
                    labelLine={false}
                    label={PieLabel}
                  >
                    {byCity.map((_, i) => (
                      <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    content={({ active, payload }) => {
                      if (!active || !payload?.length) return null
                      const d = payload[0]
                      return (
                        <div className="bg-navy-800 border border-white/10 rounded-xl px-4 py-3 shadow-xl">
                          <p className="text-xs text-slate-400 mb-1">{d.name}</p>
                          <p className="text-sm font-semibold text-blue-400">{d.value} leads</p>
                        </div>
                      )
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>

              {/* Legend */}
              <div className="mt-3 space-y-1.5 max-h-28 overflow-y-auto">
                {byCity.map((d, i) => (
                  <div key={d.city} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: PIE_COLORS[i % PIE_COLORS.length] }} />
                      <span className="text-slate-400">{d.city}</span>
                    </div>
                    <span className="text-slate-300 font-medium font-mono">{d.value}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
