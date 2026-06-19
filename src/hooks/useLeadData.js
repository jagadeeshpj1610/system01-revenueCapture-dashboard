import { useState, useEffect, useCallback, useRef } from 'react'
import {
  fetchLeads,
  computeStatsFromLeads,
  computeDailyTrend,
  computeByService,
  computeByCity,
  updateLeadStatus as apiUpdateStatus,
} from '../lib/api'

export function useLeadData() {
  const [leads, setLeads]               = useState([])
  const [loading, setLoading]           = useState(true)
  const [error, setError]               = useState(null)
  const [lastRefreshed, setLastRefreshed] = useState(null)
  const intervalRef = useRef(null)

  const loadData = useCallback(async () => {
    try {
      setError(null)
      const rawLeads = await fetchLeads()
      setLeads(rawLeads)
      setLastRefreshed(new Date())
    } catch (err) {
      setError(err.message || 'Failed to load data')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadData()
    // Auto-refresh every 5 minutes
    intervalRef.current = setInterval(loadData, 5 * 60 * 1000)
    return () => clearInterval(intervalRef.current)
  }, [loadData])

  const refresh = useCallback(() => {
    setLoading(true)
    loadData()
  }, [loadData])

  const updateLeadStatus = useCallback(async (rowIndex, newStatus) => {
    // Optimistic update — UI reflects immediately
    setLeads(prev =>
      prev.map(l => l.rowIndex === rowIndex ? { ...l, _prev: l.status, status: newStatus } : l)
    )
    try {
      await apiUpdateStatus(rowIndex, newStatus)
    } catch (err) {
      // Rollback on failure
      setLeads(prev =>
        prev.map(l => l.rowIndex === rowIndex ? { ...l, status: l._prev ?? l.status } : l)
      )
      throw err
    }
  }, [])

  // Derived — recomputed on every leads change
  const stats      = leads.length > 0 ? computeStatsFromLeads(leads) : null
  const dailyTrend = leads.length > 0 ? computeDailyTrend(leads) : []
  const byService  = leads.length > 0 ? computeByService(leads) : []
  const byCity     = leads.length > 0 ? computeByCity(leads) : []

  return {
    leads,
    stats,
    loading,
    error,
    lastRefreshed,
    refresh,
    updateLeadStatus,
    charts: { dailyTrend, byService, byCity },
  }
}
