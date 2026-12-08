/** Parent login session + device identity helpers (token lives in localStorage, authority lives on the server). */
const PS_KEY = 'infinity_parent_session';

export interface ParentSession {
  parentToken: string;
  familyId: string;
  parentEmail: string;
}

export function getParentSession(): ParentSession | null {
  try {
    const raw = localStorage.getItem(PS_KEY);
    return raw ? (JSON.parse(raw) as ParentSession) : null;
  } catch {
    return null;
  }
}
export function setParentSession(s: ParentSession | null) {
  try {
    if (s) localStorage.setItem(PS_KEY, JSON.stringify(s));
    else localStorage.removeItem(PS_KEY);
  } catch {}
}
export function getDeviceToken(): string {
  try {
    return localStorage.getItem('infinity_device_token') || '';
  } catch {
    return '';
  }
}

/** fetch with the parent's bearer token; on 401 the session is cleared so the login screen reappears. */
export async function parentFetch(url: string, init: RequestInit = {}) {
  const sess = getParentSession();
  const res = await fetch(url, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init.headers || {}),
      ...(sess ? { Authorization: `Bearer ${sess.parentToken}` } : {}),
    },
  });
  if (res.status === 401) {
    setParentSession(null);
    window.dispatchEvent(new Event('infinity:parent-session-changed'));
  }
  return res;
}
