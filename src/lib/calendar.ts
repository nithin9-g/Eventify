export interface CalendarEvent {
  title: string;
  description?: string;
  location?: string;
  date: string; // YYYY-MM-DD or readable string
  time?: string; // HH:MM
}

function parseDateTime(dateStr: string, timeStr?: string): { start: Date; end: Date } {
  let start = new Date(dateStr);
  if (isNaN(start.getTime())) {
    start = new Date();
  }

  if (timeStr) {
    const [hours, minutes] = timeStr.split(':').map((v) => parseInt(v, 10) || 0);
    start.setHours(hours, minutes, 0, 0);
  } else {
    start.setHours(9, 0, 0, 0);
  }

  const end = new Date(start.getTime() + 2 * 60 * 60 * 1000); // default 2 hours duration
  return { start, end };
}

function formatDateISO(date: Date): string {
  return date.toISOString().replace(/-|:|\.\d\d\d/g, '');
}

export function getGoogleCalendarUrl(event: CalendarEvent): string {
  const { start, end } = parseDateTime(event.date, event.time);
  const dates = `${formatDateISO(start)}/${formatDateISO(end)}`;

  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: event.title,
    dates: dates,
    details: event.description || '',
    location: event.location || '',
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function getOutlookCalendarUrl(event: CalendarEvent): string {
  const { start, end } = parseDateTime(event.date, event.time);

  const params = new URLSearchParams({
    path: '/calendar/action/compose',
    rru: 'addevent',
    subject: event.title,
    startdt: start.toISOString(),
    enddt: end.toISOString(),
    body: event.description || '',
    location: event.location || '',
  });

  return `https://outlook.live.com/calendar/0/deeplink/compose?${params.toString()}`;
}

export function downloadIcsFile(event: CalendarEvent): void {
  const { start, end } = parseDateTime(event.date, event.time);

  const icsContent = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Eventify//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `SUMMARY:${event.title}`,
    `DESCRIPTION:${(event.description || '').replace(/\n/g, '\\n')}`,
    `LOCATION:${event.location || ''}`,
    `DTSTART:${formatDateISO(start)}`,
    `DTEND:${formatDateISO(end)}`,
    `STATUS:CONFIRMED`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `${event.title.toLowerCase().replace(/[^a-z0-9]/g, '_')}.ics`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
}
