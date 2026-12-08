import { showToast } from './emailUtils';

const VERIFIED_STORAGE_KEY = 'infinity_verified_emails';

export function getVerifiedEmailsMap(): Record<string, boolean> {
  if (typeof window === 'undefined') return {};
  try {
    return JSON.parse(localStorage.getItem(VERIFIED_STORAGE_KEY) || '{}') || {};
  } catch {
    return {};
  }
}

export function isEmailVerified(email?: string): boolean {
  if (!email || !email.trim()) return false;
  return Boolean(getVerifiedEmailsMap()[email.trim().toLowerCase()]);
}

export function setEmailVerified(email: string, verified: boolean = true): void {
  if (!email || !email.trim() || typeof window === 'undefined') return;
  const map = getVerifiedEmailsMap();
  map[email.trim().toLowerCase()] = verified;
  try {
    localStorage.setItem(VERIFIED_STORAGE_KEY, JSON.stringify(map));
  } catch {}
}

/**
 * Asks the SERVER to email a 6-digit code. The browser never generates or stores a code,
 * so verification cannot be faked. If the email could not be sent, the real reason is returned.
 */
export async function sendEmailOtp(
  email: string,
  role: 'student' | 'mother' | 'father' | 'parent' = 'parent'
): Promise<{ success: boolean; message: string; devOtp?: string }> {
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
    return { success: false, message: 'Please enter a valid email address.' };
  }
  const cleanEmail = email.trim().toLowerCase();
  try {
    const res = await fetch('/api/auth/send-otp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: cleanEmail, role }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.success) {
      return { success: false, message: data.error || 'Could not send the verification email. Please try again.' };
    }
    if (data.devMode && data.otp) {
      showToast(`Demo mode: email is not set up, your code is ${data.otp}`, 'info');
      return { success: true, message: 'Demo code shown.', devOtp: data.otp };
    }
    return { success: true, message: `We emailed a 6-digit code to ${cleanEmail}. Check your inbox and spam folder.` };
  } catch {
    return { success: false, message: 'Network error - could not reach the server.' };
  }
}

export async function verifyEmailOtp(
  email: string,
  enteredOtp: string
): Promise<{ success: boolean; message: string; proof?: string }> {
  const cleanEmail = (email || '').trim().toLowerCase();
  const cleanOtp = (enteredOtp || '').trim();
  if (!cleanEmail) return { success: false, message: 'Invalid email address.' };
  if (cleanOtp.length < 6) return { success: false, message: 'Please enter the 6-digit code.' };
  try {
    const res = await fetch('/api/auth/verify-otp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: cleanEmail, otp: cleanOtp }),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok && data.success) {
      setEmailVerified(cleanEmail, true);
      return { success: true, message: 'Email verified.', proof: data.proof };
    }
    return { success: false, message: data.error || 'Invalid or expired code.' };
  } catch {
    return { success: false, message: 'Network error - could not verify the code.' };
  }
}
