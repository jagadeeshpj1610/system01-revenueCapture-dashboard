import React from 'react'

export function SkeletonCard() {
  return (
    <div className="card p-5 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <div className="skeleton h-3 w-24 rounded" />
        <div className="skeleton w-8 h-8 rounded-lg" />
      </div>
      <div className="skeleton h-8 w-20 rounded mt-1" />
      <div className="skeleton h-3 w-32 rounded" />
    </div>
  )
}

export function SkeletonChart({ height = 280 }) {
  return (
    <div className="card p-5">
      <div className="flex items-center justify-between mb-5">
        <div className="skeleton h-4 w-40 rounded" />
        <div className="skeleton h-3 w-24 rounded" />
      </div>
      <div className="skeleton rounded-lg" style={{ height }} />
    </div>
  )
}

export function SkeletonTable() {
  return (
    <div className="card overflow-hidden">
      <div className="p-5 border-b border-white/5 flex items-center justify-between">
        <div className="skeleton h-4 w-32 rounded" />
        <div className="skeleton h-8 w-24 rounded-lg" />
      </div>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-white/5">
              {['w-32', 'w-24', 'w-28', 'w-20', 'w-24', 'w-20', 'w-28'].map((w, i) => (
                <th key={i} className="text-left px-4 py-3">
                  <div className={`skeleton h-3 ${w} rounded`} />
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: 8 }).map((_, i) => (
              <tr key={i} className="border-b border-white/5">
                {['w-32', 'w-24', 'w-28', 'w-20', 'w-24', 'w-20', 'w-24'].map((w, j) => (
                  <td key={j} className="px-4 py-3.5">
                    <div className={`skeleton h-3 ${w} rounded`} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
