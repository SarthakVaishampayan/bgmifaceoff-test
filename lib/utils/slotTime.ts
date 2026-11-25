/**
 * Helper utility to determine if a tournament match slot has already passed/ended or closed for booking.
 * Takes slot.date ("YYYY-MM-DD") and slot.time_label (e.g. "1:00 PM – 3:00 PM", "9:00 PM – 11:00 PM").
 * 
 * CORE BUSINESS LOGIC:
 * The slot automatically closes 13 minutes after the starting time of the slot
 * if the admin has not manually closed it.
 */

/**
 * Extract time parts in Indian Standard Time (Asia/Kolkata, UTC+5:30)
 * Works consistently across browser, local machine, and cloud servers (Vercel/Node).
 */
export function getISTParts(d: Date = new Date()): {
  year: number
  month: number
  day: number
  hour: number
  minute: number
  second: number
  dateStr: string
} {
  try {
    const formatter = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Kolkata',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    })
    const parts = Object.fromEntries(formatter.formatToParts(d).map(p => [p.type, p.value]))
    const rawHour = parseInt(parts.hour, 10)
    const hour = rawHour === 24 ? 0 : rawHour
    return {
      year: parseInt(parts.year, 10),
      month: parseInt(parts.month, 10),
      day: parseInt(parts.day, 10),
      hour,
      minute: parseInt(parts.minute, 10),
      second: parseInt(parts.second, 10),
      dateStr: `${parts.year}-${parts.month}-${parts.day}`,
    }
  } catch (e) {
    const utcEpoch = d.getTime() + (d.getTimezoneOffset() * 60000)
    const ist = new Date(utcEpoch + 5.5 * 60 * 60 * 1000)
    const year = ist.getFullYear()
    const month = String(ist.getMonth() + 1).padStart(2, '0')
    const day = String(ist.getDate()).padStart(2, '0')
    return {
      year,
      month: ist.getMonth() + 1,
      day: ist.getDate(),
      hour: ist.getHours(),
      minute: ist.getMinutes(),
      second: ist.getSeconds(),
      dateStr: `${year}-${month}-${day}`,
    }
  }
}

/**
 * Extracts the starting time of the slot window in minutes from midnight (0 to 1439).
 * E.g.:
 * - "1:00 PM – 3:00 PM" -> 13 * 60 + 0 = 780 (1:00 PM)
 * - "9:00 PM – 11:00 PM" -> 21 * 60 + 0 = 1260 (9:00 PM)
 * - "11:00 AM – 1:00 PM" -> 11 * 60 + 0 = 660 (11:00 AM)
 * - "4:00 PM – 6:00 PM (M1: 4:12 PM...)" -> 16 * 60 + 0 = 960 (4:00 PM)
 */
export function getSlotStartMinutes(timeLabelStr: string): number {
  if (!timeLabelStr) return 21 * 60 // Default 9:00 PM

  // Take the starting portion before the dash/range separator
  const windowStartPart = timeLabelStr.split(/[-–—]/)[0]?.trim() || timeLabelStr
  const match =
    windowStartPart.match(/(\d{1,2}):?(\d{2})?\s*(AM|PM)/i) ||
    timeLabelStr.match(/(\d{1,2}):?(\d{2})?\s*(AM|PM)/i)

  if (!match) return 21 * 60

  let hours = parseInt(match[1], 10)
  const minutes = match[2] ? parseInt(match[2], 10) : 0
  const meridian = match[3].toUpperCase()

  if (meridian === 'PM' && hours < 12) {
    hours += 12
  } else if (meridian === 'AM' && hours === 12) {
    hours = 0
  }

  return hours * 60 + minutes
}

/**
 * Backward compatibility helper for match list time cards.
 */
export function getFirstMatchStartMinutes(timeLabelStr: string): number {
  if (!timeLabelStr) return 21 * 60 + 12

  const match1Regex = /(?:match\s*1|m1)\D*(\d{1,2}):?(\d{2})?\s*(AM|PM)/i
  const match1Hit = timeLabelStr.match(match1Regex)

  if (match1Hit) {
    let hours = parseInt(match1Hit[1], 10)
    const minutes = match1Hit[2] ? parseInt(match1Hit[2], 10) : 0
    const meridian = match1Hit[3].toUpperCase()

    if (meridian === 'PM' && hours < 12) {
      hours += 12
    } else if (meridian === 'AM' && hours === 12) {
      hours = 0
    }
    return hours * 60 + minutes
  }

  // Otherwise, default Match 1 is 12 minutes after slot start time
  return getSlotStartMinutes(timeLabelStr) + 12
}

export function parseTimeToMinutes(timeStr: string): number | null {
  if (!timeStr?.trim()) return null
  const cleaned = timeStr.trim().toUpperCase()
  const m = cleaned.match(/(\d{1,2}):?(\d{2})?\s*(AM|PM)?/)
  if (!m) return null

  let hours = parseInt(m[1], 10)
  const minutes = m[2] ? parseInt(m[2], 10) : 0
  const meridian = m[3]

  if (meridian === 'PM' && hours < 12) {
    hours += 12
  } else if (meridian === 'AM' && hours === 12) {
    hours = 0
  }

  return ((hours * 60 + minutes) % 1440 + 1440) % 1440
}

export function formatMinutesToTimeString(totalMinutes: number): string {
  const normalizedMinutes = ((totalMinutes % 1440) + 1440) % 1440
  let hours = Math.floor(normalizedMinutes / 60)
  const minutes = normalizedMinutes % 60

  const period = hours >= 12 ? 'PM' : 'AM'
  hours = hours % 12
  if (hours === 0) hours = 12

  const minStr = String(minutes).padStart(2, '0')
  return `${hours}:${minStr} ${period}`
}

/**
 * Helper to determine if a slot is a Semi Finals tournament stage slot.
 */
export function isSemiFinalsSlot(
  slot: { date?: string | null; time_label?: string | null; capacity?: number | null } | null | undefined
): boolean {
  if (!slot) return false
  const label = (slot.time_label || '').toLowerCase()
  if (label.includes('semi') || label.includes('bgqs') || label.includes('week')) return true
  const date = (slot.date || '').split('T')[0].trim()
  if (date === '2026-10-17' || date === '2026-10-18' || date === '2026-10-10' || date === '2026-10-11' || date >= '2026-12-01') return true
  if ((slot.capacity || 0) >= 999) return true
  return false
}

/**
 * Checks if a slot is closed or past.
 * Logic:
 * 1. If admin marked as 'completed' or 'closed' -> closed.
 * 2. Semi Finals stage slots NEVER auto-expire by clock or date.
 *    They remain open until an admin explicitly sets status to 'closed', 'full', or 'completed'.
 * 3. If slot date is earlier than today in IST -> closed.
 * 4. If slot date is later than today in IST -> not closed.
 * 5. If slot date is today:
 *    Uses customCloseTime (specific time or minutes offset), or falls back to defaultCloseMinutes (default: 13).
 */
export function isSlotPastOrEnded(
  dateStr: string,
  timeLabelStr: string,
  status?: string,
  customCloseTime?: string | number | null,
  defaultCloseMinutes: number | string = 13,
  capacity?: number | null
): boolean {
  // If explicitly marked completed, closed, or full by admin in DB
  if (status === 'completed' || status === 'closed' || status === 'full') return true

  // Semi Finals slots do not automatically expire by time or date — they remain open until admin explicitly closes or completes them
  if (isSemiFinalsSlot({ date: dateStr, time_label: timeLabelStr, capacity })) {
    return status === 'full'
  }

  if (!dateStr) return false

  const ist = getISTParts()
  const cleanSlotDate = String(dateStr).split('T')[0].trim()

  if (cleanSlotDate < ist.dateStr) {
    return true // Prior date is already ended
  }

  if (cleanSlotDate > ist.dateStr) {
    return false // Future date
  }

  // Same day: slot starts at slotStartMinutes
  const slotStartMinutes = getSlotStartMinutes(timeLabelStr)
  const currentMinutes = ist.hour * 60 + ist.minute

  const fallbackOffset = parseInt(String(defaultCloseMinutes || '13'), 10) || 13
  let cutoffMinutes = slotStartMinutes + fallbackOffset

  if (customCloseTime !== undefined && customCloseTime !== null && String(customCloseTime).trim() !== '') {
    const rawCustom = String(customCloseTime).trim()
    if (/^\+?\d+$/.test(rawCustom)) {
      cutoffMinutes = slotStartMinutes + parseInt(rawCustom.replace(/^\+/, ''), 10)
    } else {
      const parsedExact = parseTimeToMinutes(rawCustom)
      if (parsedExact !== null) {
        cutoffMinutes = parsedExact
        // If slot starts in late evening (e.g. 11 PM) and cutoff is early morning (e.g. 12:15 AM)
        if (slotStartMinutes > 12 * 60 && cutoffMinutes < 6 * 60) {
          cutoffMinutes += 1440
        }
      }
    }
  }

  const normalizedCurrent = (slotStartMinutes > 12 * 60 && currentMinutes < 6 * 60)
    ? currentMinutes + 1440
    : currentMinutes

  return normalizedCurrent >= cutoffMinutes
}

export const isSlotRegistrationClosed = isSlotPastOrEnded

/**
 * Strips out any custom match timings annotation (e.g. "(Match 1: 1:12 PM...)")
 * to return strictly the slot window label.
 * E.g. "5:00 PM – 7:00 PM (Match 1: 1:12 PM, Match 2: 1:52 PM, Match 3: 2:32 PM)" -> "5:00 PM – 7:00 PM"
 * E.g. "9:00 PM – 11:00 PM" -> "9:00 PM – 11:00 PM"
 */
export function getSlotWindowOnly(timeLabelStr: string): string {
  if (!timeLabelStr) return ''
  return timeLabelStr.split('(')[0].trim()
}

/**
 * Extracts a specific match time string if specified in the time label.
 */
export function parseMatchTime(timeLabelStr: string, matchNum: number): string {
  if (!timeLabelStr) return ''
  const regex = new RegExp(`(?:match\\s*${matchNum}|m${matchNum})\\s*[:=-]?\\s*(\\d{1,2}(?::\\d{2})?\\s*(?:AM|PM))`, 'i')
  const hit = timeLabelStr.match(regex)
  if (!hit) return ''
  return hit[1].trim().replace(/\s*(AM|PM)/i, ' $1').toUpperCase()
}

export interface MatchScheduleItem {
  name: string
  time: string
  map: string
}

/**
 * Computes the 3 match timings for a slot:
 * Prioritizes slot custom overrides (m1, m2, m3), then falls back to slotStartMinutes + configured offsets.
 */
export function computeSlotMatchTimes(
  timeLabelStr: string,
  overrides?: { m1?: string; m2?: string; m3?: string } | null,
  offsets?: { m1?: number; m2?: number; m3?: number } | null
): MatchScheduleItem[] {
  const startMinutes = getSlotStartMinutes(timeLabelStr)
  const off1 = offsets?.m1 ?? 12
  const off2 = offsets?.m2 ?? 52
  const off3 = offsets?.m3 ?? 92

  const time1 = overrides?.m1?.trim() || formatMinutesToTimeString(startMinutes + off1)
  const time2 = overrides?.m2?.trim() || formatMinutesToTimeString(startMinutes + off2)
  const time3 = overrides?.m3?.trim() || formatMinutesToTimeString(startMinutes + off3)

  return [
    { name: 'MATCH 1', time: time1, map: 'Erangel' },
    { name: 'MATCH 2', time: time2, map: 'Rondo' },
    { name: 'MATCH 3', time: time3, map: 'Miramar' },
  ]
}
