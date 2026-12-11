export interface ReminderPreset {
  id: 'week' | 'two-weeks' | 'next-month' | 'three-months';
  title: string;
  dateISO: string;
  formattedDate: string;
}

export function addDays(base: Date, days: number): Date {
  const next = new Date(base.getFullYear(), base.getMonth(), base.getDate() + days);
  return next;
}

export function toLocalISODate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseLocalISODate(iso: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return null;
  const [, y, m, d] = match;
  const parsed = new Date(Number(y), Number(m) - 1, Number(d));
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed;
}

export function formatReadableDate(iso: string): string {
  const date = parseLocalISODate(iso);
  if (!date) return iso;
  return date.toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
  });
}

export function formatShortDate(iso: string): string {
  const date = parseLocalISODate(iso);
  if (!date) return iso;
  return date.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
}

export function getTomorrowISO(): string {
  return toLocalISODate(addDays(new Date(), 1));
}

export function isDateInPast(iso: string): boolean {
  const parsed = parseLocalISODate(iso);
  if (!parsed) return true;
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return parsed < today;
}

export function getReminderPresets(): ReminderPreset[] {
  const today = new Date();
  const inWeek = addDays(today, 7);
  const inTwoWeeks = addDays(today, 14);
  const nextMonth = addDays(today, 30);
  const threeMonths = addDays(today, 90);

  return [
    {
      id: 'week',
      title: 'In a week',
      dateISO: toLocalISODate(inWeek),
      formattedDate: formatReadableDate(toLocalISODate(inWeek)),
    },
    {
      id: 'two-weeks',
      title: 'In two weeks',
      dateISO: toLocalISODate(inTwoWeeks),
      formattedDate: formatReadableDate(toLocalISODate(inTwoWeeks)),
    },
    {
      id: 'next-month',
      title: 'Next month',
      dateISO: toLocalISODate(nextMonth),
      formattedDate: formatReadableDate(toLocalISODate(nextMonth)),
    },
    {
      id: 'three-months',
      title: 'In 3 months',
      dateISO: toLocalISODate(threeMonths),
      formattedDate: formatReadableDate(toLocalISODate(threeMonths)),
    },
  ];
}

function escapeIcsText(input: string): string {
  return input
    .replace(/\\/g, '\\\\')
    .replace(/\r?\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;');
}

export function buildIcsContent(params: {
  title: string;
  description: string;
  dateISO: string;
  uid?: string;
}): string {
  const date = parseLocalISODate(params.dateISO) || addDays(new Date(), 7);
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');

  // Schedule reminder at 10:00 AM - 10:30 AM local time on chosen date
  const dtStart = `${y}${m}${d}T100000`;
  const dtEnd = `${y}${m}${d}T103000`;

  const now = new Date();
  const stamp = now
    .toISOString()
    .replace(/[-:]/g, '')
    .replace(/\.\d{3}Z$/, 'Z');

  const uid = params.uid || `uc-home-planner-${Date.now()}@urbancompany-prototype.local`;

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//UC Home Planner//Prototype//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${stamp}`,
    `DTSTART:${dtStart}`,
    `DTEND:${dtEnd}`,
    `SUMMARY:${escapeIcsText(`UC Home Planner reminder: ${params.title}`)}`,
    `DESCRIPTION:${escapeIcsText(params.description)}`,
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    `DESCRIPTION:${escapeIcsText(`Reminder: ${params.title}`)}`,
    'TRIGGER:-PT15M',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ];

  return lines.join('\r\n');
}

export function downloadIcsReminder(params: {
  title: string;
  description: string;
  dateISO: string;
  uid?: string;
}): void {
  const ics = buildIcsContent(params);
  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const safeSlug = params.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 40);
  link.href = url;
  link.download = `uc-home-planner-${safeSlug || 'reminder'}.ics`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
