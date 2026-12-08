/**
 * Google Workspace API Client for Infinity Study Hub
 * Integrates Gmail, Google Calendar, Google Sheets, and Google Classroom.
 * Follows the mandatory User Confirmation pattern for mutating/destructive operations.
 */

// Helper to encode utf-8 string to base64url for Gmail API
function toBase64Url(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary)
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

// ---------------------------------------------------------------------------
// 1. GMAIL API
// ---------------------------------------------------------------------------

export interface GmailMessageSummary {
  id: string;
  threadId: string;
  subject: string;
  from: string;
  date: string;
  snippet: string;
}

export async function listGmailMessages(token: string, query = 'study OR exam OR cbse OR homework'): Promise<GmailMessageSummary[]> {
  const url = `https://gmail.googleapis.com/gmail/v1/users/me/messages?maxResults=10&q=${encodeURIComponent(query)}`;
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` }
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error?.message || `Gmail API error (${res.status})`);
  }
  const data = await res.json();
  const messages: GmailMessageSummary[] = [];

  if (Array.isArray(data.messages)) {
    for (const item of data.messages.slice(0, 6)) {
      try {
        const msgRes = await fetch(`https://gmail.googleapis.com/gmail/v1/users/me/messages/${item.id}?format=metadata`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (msgRes.ok) {
          const detail = await msgRes.json();
          const headers = detail.payload?.headers || [];
          const subject = headers.find((h: any) => h.name.toLowerCase() === 'subject')?.value || '(No Subject)';
          const from = headers.find((h: any) => h.name.toLowerCase() === 'from')?.value || 'Unknown Sender';
          const date = headers.find((h: any) => h.name.toLowerCase() === 'date')?.value || '';
          messages.push({
            id: detail.id,
            threadId: detail.threadId,
            subject,
            from,
            date,
            snippet: detail.snippet || ''
          });
        }
      } catch {}
    }
  }

  return messages;
}

export async function sendGmailMessage(
  token: string,
  to: string,
  subject: string,
  body: string
): Promise<{ id: string }> {
  const rawMessage = [
    `To: ${to}`,
    `Subject: ${subject}`,
    'Content-Type: text/plain; charset=utf-8',
    'MIME-Version: 1.0',
    '',
    body
  ].join('\r\n');

  const encoded = toBase64Url(rawMessage);

  const res = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ raw: encoded })
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error?.message || `Failed to send email (${res.status})`);
  }

  return res.json();
}

// ---------------------------------------------------------------------------
// 2. GOOGLE CALENDAR API
// ---------------------------------------------------------------------------

export interface CalendarEventSummary {
  id: string;
  summary: string;
  description?: string;
  start: string;
  end: string;
  htmlLink?: string;
}

export async function listCalendarEvents(token: string): Promise<CalendarEventSummary[]> {
  const now = new Date().toISOString();
  const url = `https://www.googleapis.com/calendar/v3/calendars/primary/events?timeMin=${encodeURIComponent(now)}&maxResults=10&singleEvents=true&orderBy=startTime`;

  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` }
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error?.message || `Calendar API error (${res.status})`);
  }

  const data = await res.json();
  const items = data.items || [];
  return items.map((e: any) => ({
    id: e.id,
    summary: e.summary || '(Untitled Event)',
    description: e.description || '',
    start: e.start?.dateTime || e.start?.date || '',
    end: e.end?.dateTime || e.end?.date || '',
    htmlLink: e.htmlLink || ''
  }));
}

export async function createCalendarEvent(
  token: string,
  summary: string,
  description: string,
  startTimeIso: string,
  endTimeIso: string
): Promise<CalendarEventSummary> {
  const url = 'https://www.googleapis.com/calendar/v3/calendars/primary/events';
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      summary,
      description,
      start: { dateTime: startTimeIso },
      end: { dateTime: endTimeIso },
      reminders: { useDefault: true }
    })
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error?.message || `Failed to create calendar event (${res.status})`);
  }

  const created = await res.json();
  return {
    id: created.id,
    summary: created.summary,
    description: created.description,
    start: created.start?.dateTime || created.start?.date,
    end: created.end?.dateTime || created.end?.date,
    htmlLink: created.htmlLink
  };
}

export async function deleteCalendarEvent(token: string, eventId: string): Promise<void> {
  const url = `https://www.googleapis.com/calendar/v3/calendars/primary/events/${eventId}`;
  const res = await fetch(url, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` }
  });
  if (!res.ok && res.status !== 404) {
    throw new Error(`Failed to delete calendar event (${res.status})`);
  }
}

// ---------------------------------------------------------------------------
// 3. GOOGLE SHEETS API
// ---------------------------------------------------------------------------

export interface SheetCreationResult {
  spreadsheetId: string;
  spreadsheetUrl: string;
  title: string;
}

export async function createStudySpreadsheet(
  token: string,
  title: string,
  headers: string[],
  rows: string[][]
): Promise<SheetCreationResult> {
  const url = 'https://sheets.googleapis.com/v4/spreadsheets';
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      properties: { title },
      sheets: [
        {
          properties: { title: 'Study Progress' },
          data: [
            {
              startRow: 0,
              startColumn: 0,
              rowData: [
                {
                  values: headers.map((h) => ({ userEnteredValue: { stringValue: h } }))
                },
                ...rows.map((row) => ({
                  values: row.map((cell) => ({ userEnteredValue: { stringValue: String(cell) } }))
                }))
              ]
            }
          ]
        }
      ]
    })
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error?.message || `Failed to create spreadsheet (${res.status})`);
  }

  const data = await res.json();
  return {
    spreadsheetId: data.spreadsheetId,
    spreadsheetUrl: data.spreadsheetUrl,
    title: data.properties?.title || title
  };
}

export async function appendSpreadsheetRow(
  token: string,
  spreadsheetId: string,
  rowValues: string[]
): Promise<void> {
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/A1:append?valueInputOption=USER_ENTERED`;
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      values: [rowValues]
    })
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error?.message || `Failed to append row (${res.status})`);
  }
}

// ---------------------------------------------------------------------------
// 4. GOOGLE CLASSROOM API
// ---------------------------------------------------------------------------

export interface ClassroomCourseSummary {
  id: string;
  name: string;
  section?: string;
  descriptionHeading?: string;
  room?: string;
  courseState: string;
  alternateLink?: string;
}

export interface ClassroomCourseWorkSummary {
  id: string;
  title: string;
  description?: string;
  state: string;
  dueDate?: { year: number; month: number; day: number };
  dueTime?: { hours: number; minutes: number };
  maxPoints?: number;
  alternateLink?: string;
}

export async function listClassroomCourses(token: string): Promise<ClassroomCourseSummary[]> {
  const url = 'https://classroom.googleapis.com/v1/courses?courseStates=ACTIVE&pageSize=10';
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` }
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error?.message || `Classroom API error (${res.status})`);
  }

  const data = await res.json();
  const courses = data.courses || [];
  return courses.map((c: any) => ({
    id: c.id,
    name: c.name || '(Untitled Course)',
    section: c.section || '',
    descriptionHeading: c.descriptionHeading || '',
    room: c.room || '',
    courseState: c.courseState || 'ACTIVE',
    alternateLink: c.alternateLink || ''
  }));
}

export async function listCourseWork(token: string, courseId: string): Promise<ClassroomCourseWorkSummary[]> {
  const url = `https://classroom.googleapis.com/v1/courses/${courseId}/courseWork?pageSize=10`;
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` }
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error?.message || `Failed to fetch coursework (${res.status})`);
  }

  const data = await res.json();
  const list = data.courseWork || [];
  return list.map((w: any) => ({
    id: w.id,
    title: w.title || '(Untitled Assignment)',
    description: w.description || '',
    state: w.state || 'PUBLISHED',
    dueDate: w.dueDate,
    dueTime: w.dueTime,
    maxPoints: w.maxPoints,
    alternateLink: w.alternateLink || ''
  }));
}
