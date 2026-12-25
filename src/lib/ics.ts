export interface CalEvent { uid: string; title: string; start: number; end: number; text?: string; everyHours?: number; alarmMin?: number }
const stamp = (ms: number) => new Date(ms).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n')
/** RFC 5545: Zeilen höchstens 75 Oktette, Umbruch mit Leerzeichen. */
function fold(line: string): string {
  const enc = new TextEncoder()
  let out = '', cur = '', size = 0
  for (const ch of line) {
    const b = enc.encode(ch).length
    if (size + b > 74) { out += cur + '\r\n '; cur = ''; size = 1 }
    cur += ch; size += b
  }
  return out + cur
}
export function toICS(events: CalEvent[], now = Date.now()): string {
  const l = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Sir Gaert//Backplaner//DE', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH']
  for (const e of events) {
    l.push('BEGIN:VEVENT', `UID:${e.uid}@sir-gaert`, `DTSTAMP:${stamp(now)}`, `DTSTART:${stamp(e.start)}`,
      `DTEND:${stamp(Math.max(e.end, e.start + 5 * 60000))}`, `SUMMARY:${esc(e.title)}`)
    if (e.text) l.push(`DESCRIPTION:${esc(e.text)}`)
    if (e.everyHours) l.push(e.everyHours % 24 === 0 ? `RRULE:FREQ=DAILY;INTERVAL=${e.everyHours / 24}` : `RRULE:FREQ=HOURLY;INTERVAL=${e.everyHours}`)
    l.push('BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${esc(e.title)}`, `TRIGGER:-PT${e.alarmMin ?? 0}M`, 'END:VALARM', 'END:VEVENT')
  }
  l.push('END:VCALENDAR')
  return l.map(fold).join('\r\n') + '\r\n'
}
