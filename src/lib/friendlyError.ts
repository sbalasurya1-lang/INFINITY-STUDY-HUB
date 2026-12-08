/** turn browser/network errors into words a student understands */
export function friendlyError(e: any, fallback = 'Something went wrong. Please try again.'): string {
  const m = String(e?.message || '');
  if (/failed to fetch|networkerror|load failed|network request failed/i.test(m)) return "Can't reach the server right now. Check your internet connection and try again in a moment.";
  if (e?.name === 'AbortError' || /aborted/i.test(m)) return 'That took too long. Please try again.';
  if (/unexpected token|json/i.test(m)) return 'The server sent an unexpected reply. Please try again.';
  return m || fallback;
}
