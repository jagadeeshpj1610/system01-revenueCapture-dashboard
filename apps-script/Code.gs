/**
 * ============================================================
 *  System 01 — Lead Analytics Dashboard
 *  Google Apps Script Backend
 *  Sheet: System01 - CRM → Sheet1
 * ============================================================
 *
 *  COLUMN MAP (exactly as your sheet):
 *  A: Timestamp | B: Name | C: Phone | D: Service |
 *  E: City      | F: Preferred Time  | G: Message  | H: Status
 *
 *  SETUP:
 *  1. Extensions → Apps Script → paste this file
 *  2. Deploy → New Deployment → Web App
 *     Execute as: Me | Who has access: Anyone
 *  3. Authorise → copy the /exec URL
 *  4. In src/lib/api.js replace BASE_URL with that URL
 * ============================================================
 */

const SHEET_NAME = 'Sheet1'

const COL = {
  TIMESTAMP:      1,  // A
  NAME:           2,  // B
  PHONE:          3,  // C
  SERVICE:        4,  // D
  CITY:           5,  // E
  PREFERRED_TIME: 6,  // F
  MESSAGE:        7,  // G
  STATUS:         8,  // H
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getSheet() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME)
  if (!sheet) throw new Error('Sheet "' + SHEET_NAME + '" not found')
  return sheet
}

function json(data) {
  return ContentService
    .createTextOutput(JSON.stringify({ status: 'ok', data }))
    .setMimeType(ContentService.MimeType.JSON)
}

function jsonErr(msg) {
  return ContentService
    .createTextOutput(JSON.stringify({ status: 'error', message: msg }))
    .setMimeType(ContentService.MimeType.JSON)
}

// ─── Timestamp parser ─────────────────────────────────────────────────────────
// Handles both Date objects and strings like "19/06/2026, 12:12:47"

function parseTimestamp(raw) {
  if (!raw) return ''
  if (raw instanceof Date) return raw.toISOString()
  const s = raw.toString().trim()
  // "DD/MM/YYYY, HH:MM:SS" → reorder to ISO-compatible
  const m = s.match(/^(\d{2})\/(\d{2})\/(\d{4}),?\s*(\d{2}:\d{2}(?::\d{2})?)$/)
  if (m) return new Date(`${m[3]}-${m[2]}-${m[1]}T${m[4]}`).toISOString()
  // fallback
  const d = new Date(s)
  return isNaN(d) ? s : d.toISOString()
}

// ─── GET ──────────────────────────────────────────────────────────────────────

function doGet(e) {
  try {
    const route = (e && e.parameter && e.parameter.route) || 'leads'
    if (route === 'leads') return getLeads()
    if (route === 'stats')  return getStats()
    return jsonErr('Unknown route: ' + route)
  } catch (ex) {
    return jsonErr(ex.message)
  }
}

// ─── POST ─────────────────────────────────────────────────────────────────────

function doPost(e) {
  try {
    const body   = JSON.parse(e.postData.contents)
    if (body.action === 'updateStatus') return updateStatus(body.rowIndex, body.status)
    return jsonErr('Unknown action: ' + body.action)
  } catch (ex) {
    return jsonErr(ex.message)
  }
}

// ─── Route: leads ─────────────────────────────────────────────────────────────

function getLeads() {
  const sheet   = getSheet()
  const lastRow = sheet.getLastRow()
  if (lastRow < 2) return json([])

  const values = sheet.getRange(2, 1, lastRow - 1, 8).getValues()

  const leads = values
    .map((row, i) => ({
      rowIndex:     i + 2,
      timestamp:    parseTimestamp(row[COL.TIMESTAMP - 1]),
      name:         String(row[COL.NAME - 1] || '').trim(),
      phone:        String(row[COL.PHONE - 1] || '').trim(),
      service:      String(row[COL.SERVICE - 1] || '').trim(),
      city:         String(row[COL.CITY - 1] || '').trim(),
      preferredTime:String(row[COL.PREFERRED_TIME - 1] || '').trim(),
      message:      String(row[COL.MESSAGE - 1] || '').trim(),
      status:       String(row[COL.STATUS - 1] || 'New').trim(),
    }))
    .filter(l => l.name || l.phone)  // skip blank rows

  // Newest first
  leads.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))

  return json(leads)
}

// ─── Route: stats ─────────────────────────────────────────────────────────────

function getStats() {
  const sheet   = getSheet()
  const lastRow = sheet.getLastRow()
  if (lastRow < 2) return json({ totalLeads: 0, todayLeads: 0, weekLeads: 0, conversionRate: 0 })

  const values  = sheet.getRange(2, 1, lastRow - 1, 8).getValues()
  const tz      = Session.getScriptTimeZone()
  const now     = new Date()
  const todayStr = Utilities.formatDate(now, tz, 'yyyy-MM-dd')
  const weekAgo  = new Date(now); weekAgo.setDate(weekAgo.getDate() - 7)

  let total = 0, today = 0, week = 0, booked = 0

  values.forEach(row => {
    const name  = String(row[COL.NAME - 1] || '').trim()
    const phone = String(row[COL.PHONE - 1] || '').trim()
    if (!name && !phone) return

    total++

    const ts     = row[COL.TIMESTAMP - 1]
    const date   = ts instanceof Date ? ts : new Date(parseTimestamp(ts))
    const status = String(row[COL.STATUS - 1] || '').trim()

    if (!isNaN(date)) {
      if (Utilities.formatDate(date, tz, 'yyyy-MM-dd') === todayStr) today++
      if (date >= weekAgo) week++
    }
    if (status === 'Booked') booked++
  })

  const conversionRate = total > 0 ? Math.round((booked / total) * 1000) / 10 : 0
  return json({ totalLeads: total, todayLeads: today, weekLeads: week, conversionRate })
}

// ─── Route: updateStatus ──────────────────────────────────────────────────────

function updateStatus(rowIndex, newStatus) {
  const valid = ['New', 'Contacted', 'Booked', 'Lost']
  if (!valid.includes(newStatus)) return jsonErr('Invalid status: ' + newStatus)
  if (!rowIndex || rowIndex < 2)  return jsonErr('Invalid row index')

  getSheet().getRange(rowIndex, COL.STATUS).setValue(newStatus)
  return json({ rowIndex, status: newStatus, updated: true })
}

// ─── Local test ───────────────────────────────────────────────────────────────

function _testLeads() { Logger.log(getLeads().getContent()) }
function _testStats() { Logger.log(getStats().getContent()) }
