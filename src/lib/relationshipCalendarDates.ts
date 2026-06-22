import {
  addMonths,
  addWeeks,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  startOfMonth,
  startOfWeek,
} from "date-fns";

export type CalendarPulseKind = "follow-up" | "milestone";

export interface CalendarPulseEvent {
  date: Date;
  kind: CalendarPulseKind;
  title: string;
  connectionId: string;
  connectionName: string;
}

export interface PulseConnectionInput {
  id: string;
  name: string;
  lastMeetingDate: string;
  cadence: string;
  notes: string;
}

const MONTH_MAP: Record<string, number> = {
  january: 0,
  jan: 0,
  february: 1,
  feb: 1,
  march: 2,
  mar: 2,
  april: 3,
  apr: 3,
  may: 4,
  june: 5,
  jun: 5,
  july: 6,
  jul: 6,
  august: 7,
  aug: 7,
  september: 8,
  sep: 8,
  sept: 8,
  october: 9,
  oct: 9,
  november: 10,
  nov: 10,
  december: 11,
  dec: 11,
};

const MILESTONE_CTX =
  /birthday|b-day|bday|anniversary|wedding|kid'?s?|children'?s?|child'?s?|\bson'?s?|\bdaughter'?s?|spouse|partner|\bturns\s+\d+|\bremember\b|\bmilestone\b/i;

export function computeNextFollowUpDate(lastMeetingDate: Date, cadence: string): Date {
  switch (cadence) {
    case "weekly":
      return addWeeks(lastMeetingDate, 1);
    case "monthly":
      return addMonths(lastMeetingDate, 1);
    case "bi-annual":
      return addMonths(lastMeetingDate, 6);
    case "quarterly":
    default:
      return addMonths(lastMeetingDate, 3);
  }
}

function projectFollowUpsInMonth(
  lastMeeting: Date,
  cadence: string,
  monthStart: Date,
  monthEnd: Date,
): Date[] {
  const step = (from: Date) => computeNextFollowUpDate(from, cadence);
  let next = step(lastMeeting);
  let guard = 0;
  while (next < monthStart && guard++ < 240) {
    next = step(next);
  }
  const out: Date[] = [];
  guard = 0;
  while (next <= monthEnd && guard++ < 240) {
    out.push(new Date(next));
    next = step(next);
  }
  return out;
}

function classifyMilestone(window: string): string {
  const w = window.toLowerCase();
  if (/anniversary/.test(w)) return "Anniversary";
  if (/wedding/.test(w)) return "Wedding";
  if (/kid|child|son|daughter/.test(w)) return "Family milestone";
  if (/birthday|b-day|bday/.test(w)) return "Birthday";
  return "Important date";
}

/** Pull yearly-ish milestone dates from free-form notes (birthdays, anniversaries, etc.). */
export function extractMilestonesFromNotes(
  notes: string,
  connectionId: string,
  connectionName: string,
  anchorMonthStart: Date,
): CalendarPulseEvent[] {
  const text = notes.trim();
  if (!text) return [];

  const anchorYear = anchorMonthStart.getFullYear();
  const results: CalendarPulseEvent[] = [];

  const ctxAround = (idx: number, len: number) => {
    const start = Math.max(0, idx - 90);
    const end = Math.min(text.length, idx + len + 90);
    return text.slice(start, end);
  };

  const pushIfValid = (d: Date, idx: number, rawLen: number) => {
    if (!MILESTONE_CTX.test(ctxAround(idx, rawLen))) return;
    results.push({
      date: d,
      kind: "milestone",
      title: `${classifyMilestone(ctxAround(idx, rawLen))} · ${connectionName}`,
      connectionId,
      connectionName,
    });
  };

  const reMonth =
    /\b(january|february|march|april|may|june|july|august|september|october|november|december|jan|feb|mar|apr|jun|jul|aug|sep|sept|oct|nov|dec)\.?\s+(\d{1,2})(?:st|nd|rd|th)?(?:\s*,?\s*(\d{4}))?\b/gi;

  let m: RegExpExecArray | null;
  while ((m = reMonth.exec(text)) !== null) {
    const mon = MONTH_MAP[m[1].toLowerCase()];
    if (mon === undefined) continue;
    const day = parseInt(m[2], 10);
    if (day < 1 || day > 31) continue;
    const y = m[3] ? parseInt(m[3], 10) : anchorYear;
    const d = new Date(y, mon, day);
    if (d.getMonth() !== mon || d.getDate() !== day) continue;
    pushIfValid(d, m.index, m[0].length);
  }

  const reSlash = /\b(\d{1,2})[/-](\d{1,2})(?:[/-](\d{2,4}))?\b/g;
  while ((m = reSlash.exec(text)) !== null) {
    const a = parseInt(m[1], 10);
    const b = parseInt(m[2], 10);
    if (a > 12) continue;
    const monthIdx = a - 1;
    const day = b;
    let y = anchorYear;
    if (m[3]) {
      let yr = parseInt(m[3], 10);
      if (m[3].length === 2) yr = yr >= 70 ? 1900 + yr : 2000 + yr;
      y = yr;
    }
    const d = new Date(y, monthIdx, day);
    if (d.getMonth() !== monthIdx || d.getDate() !== day) continue;
    pushIfValid(d, m.index, m[0].length);
  }

  const iso = /\b(\d{4})-(\d{2})-(\d{2})\b/g;
  while ((m = iso.exec(text)) !== null) {
    const y = parseInt(m[1], 10);
    const mo = parseInt(m[2], 10) - 1;
    const da = parseInt(m[3], 10);
    const d = new Date(y, mo, da);
    if (d.getMonth() !== mo || d.getDate() !== da) continue;
    pushIfValid(d, m.index, m[0].length);
  }

  const dedup = new Map<string, CalendarPulseEvent>();
  for (const ev of results) {
    const key = `${ev.connectionId}-${format(ev.date, "yyyy-MM-dd")}-${ev.kind}-${ev.title}`;
    dedup.set(key, ev);
  }
  return [...dedup.values()];
}

export function buildPulseEventsForMonth(
  connections: PulseConnectionInput[],
  visibleMonth: Date,
): CalendarPulseEvent[] {
  const monthStart = startOfMonth(visibleMonth);
  const monthEnd = endOfMonth(visibleMonth);
  const events: CalendarPulseEvent[] = [];

  for (const c of connections) {
    const lastMeeting = new Date(c.lastMeetingDate);
    if (Number.isNaN(lastMeeting.getTime())) continue;

    const cadence = c.cadence || "quarterly";
    const followUps = projectFollowUpsInMonth(lastMeeting, cadence, monthStart, monthEnd);
    for (const d of followUps) {
      events.push({
        date: d,
        kind: "follow-up",
        title: `Catch up · ${c.name}`,
        connectionId: c.id,
        connectionName: c.name,
      });
    }

    const milestones = extractMilestonesFromNotes(c.notes, c.id, c.name, monthStart);
    for (const ev of milestones) {
      if (ev.date >= monthStart && ev.date <= monthEnd) {
        events.push(ev);
      }
    }
  }

  events.sort((a, b) => a.date.getTime() - b.date.getTime());
  return events;
}

export function groupEventsByDayKey(events: CalendarPulseEvent[]): Map<string, CalendarPulseEvent[]> {
  const map = new Map<string, CalendarPulseEvent[]>();
  for (const ev of events) {
    const key = format(ev.date, "yyyy-MM-dd");
    const arr = map.get(key) ?? [];
    arr.push(ev);
    map.set(key, arr);
  }
  return map;
}

/** Calendar grid cells from Sunday-start weeks overlapping the month. */
export function getMonthGridDays(visibleMonth: Date): Date[] {
  const monthStart = startOfMonth(visibleMonth);
  const monthEnd = endOfMonth(visibleMonth);
  const gridStart = startOfWeek(monthStart, { weekStartsOn: 0 });
  const gridEnd = endOfWeek(monthEnd, { weekStartsOn: 0 });
  return eachDayOfInterval({ start: gridStart, end: gridEnd });
}

export function chunkMonthIntoWeekRows(visibleMonth: Date): Date[][] {
  const cells = getMonthGridDays(visibleMonth);
  const rows: Date[][] = [];
  for (let i = 0; i < cells.length; i += 7) {
    rows.push(cells.slice(i, i + 7));
  }
  return rows;
}

/** Event counts per calendar row (aligned with chunkMonthIntoWeekRows). */
export function countEventsPerCalendarRow(
  visibleMonth: Date,
  events: CalendarPulseEvent[],
): number[] {
  const rows = chunkMonthIntoWeekRows(visibleMonth);
  return rows.map((row) => {
    const start = row[0];
    const end = row[6];
    if (!start || !end) return 0;
    return events.filter((e) => e.date >= start && e.date <= end).length;
  });
}

export function isToday(d: Date, today: Date): boolean {
  return isSameDay(d, today);
}

export function isInDisplayedMonth(d: Date, visibleMonth: Date): boolean {
  return isSameMonth(d, visibleMonth);
}
