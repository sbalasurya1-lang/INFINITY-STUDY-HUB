/**
 * Centralized Email Dispatch Utility for Infinity Study Hub
 * Dispatches emails via standard RFC 6068 mailto: URI scheme with URI encoding.
 */

export interface EmailPayload {
  recipientEmail?: string;
  ccEmail?: string;
  subject: string;
  bodyContent: string;
  onSuccess?: () => void;
  onError?: (errorMessage: string) => void;
  customSuccessToast?: string;
}

export type ToastType = 'info' | 'success' | 'error';

export interface ToastEventDetail {
  id: string;
  message: string;
  type: ToastType;
}

/**
 * Dispatches a global toast notification across the entire application
 */
export function showToast(message: string, type: ToastType = 'info') {
  if (typeof window !== 'undefined') {
    const detail: ToastEventDetail = {
      id: 'toast-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6),
      message,
      type,
    };
    window.dispatchEvent(new CustomEvent('infinity-toast', { detail }));
  }
}

/**
 * Validates email address format
 */
export function isValidEmail(email?: string): boolean {
  if (!email) return false;
  const trimmed = email.trim();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
}

/**
 * Gets saved student/parent email from localStorage if available
 */
export function getSavedUserEmail(): string {
  try {
    const saved = localStorage.getItem('infinity_user_profile') || localStorage.getItem('carmelites_user_profile');
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed?.motherEmail && isValidEmail(parsed.motherEmail)) {
        return parsed.motherEmail.trim();
      }
      if (parsed?.email && isValidEmail(parsed.email)) {
        return parsed.email.trim();
      }
      if (parsed?.parentEmail && isValidEmail(parsed.parentEmail)) {
        return parsed.parentEmail.trim();
      }
    }
  } catch (e) {
    console.error('Error retrieving saved user email:', e);
  }
  return '';
}

export function getSavedParentEmails(): { motherEmail?: string; fatherEmail?: string } {
  try {
    const saved = localStorage.getItem('infinity_user_profile');
    if (saved) {
      const parsed = JSON.parse(saved);
      return {
        motherEmail: parsed.motherEmail,
        fatherEmail: parsed.fatherEmail,
      };
    }
  } catch (e) {
    console.error('Error retrieving parent emails:', e);
  }
  return {};
}

/**
 * Dispatches an email using mailto: protocol
 * Returns true if dispatch was initiated, false if recipient was missing/invalid
 */
export function sendMailto({
  recipientEmail,
  ccEmail,
  subject,
  bodyContent,
  onSuccess,
  onError,
  customSuccessToast = 'Opening your email client to send...',
}: EmailPayload): boolean {
  const parents = getSavedParentEmails();
  const targetEmail = (recipientEmail || parents.motherEmail || getSavedUserEmail()).trim();
  const targetCc = (ccEmail || parents.fatherEmail || '').trim();

  if (!targetEmail || !isValidEmail(targetEmail)) {
    const errorMsg = 'Please set an email address in your Student Details first.';
    showToast(errorMsg, 'error');
    if (onError) onError(errorMsg);
    return false;
  }

  try {
    const encodedSubject = encodeURIComponent(subject);
    const encodedBody = encodeURIComponent(bodyContent);
    let mailtoLink = `mailto:${targetEmail}?subject=${encodedSubject}&body=${encodedBody}`;
    if (targetCc && isValidEmail(targetCc) && targetCc !== targetEmail) {
      mailtoLink += `&cc=${encodeURIComponent(targetCc)}`;
    }

    // Show immediate user feedback
    showToast(customSuccessToast, 'success');

    // Trigger the device default email client
    setTimeout(() => {
      window.location.href = mailtoLink;
    }, 200);

    if (onSuccess) {
      onSuccess();
    }
    return true;
  } catch (err: any) {
    console.error('Error triggering mailto link:', err);
    const failMsg = 'Could not open your device email client.';
    showToast(failMsg, 'error');
    if (onError) onError(failMsg);
    return false;
  }
}

/**
 * Native Share or Mailto dispatcher with robust fallback
 */
export async function shareOrEmailTranscript({
  title,
  text,
  recipientEmail,
  subject,
}: {
  title: string;
  text: string;
  recipientEmail?: string;
  subject: string;
}): Promise<boolean> {
  // If navigator.share is available on mobile/supported desktop
  if (typeof navigator !== 'undefined' && navigator.share) {
    try {
      await navigator.share({
        title,
        text,
      });
      showToast('✅ Progress Report ready to send!', 'success');
      return true;
    } catch (shareErr: any) {
      if (shareErr.name === 'AbortError') {
        // User cancelled share dialog
        return false;
      }
      console.warn('Navigator.share failed, falling back to mailto:', shareErr);
    }
  }

  // Fallback to mailto
  const targetEmail = recipientEmail || getSavedUserEmail();
  const encodedSubject = encodeURIComponent(subject);
  const encodedBody = encodeURIComponent(text);
  const mailtoLink = targetEmail && isValidEmail(targetEmail)
    ? `mailto:${targetEmail}?subject=${encodedSubject}&body=${encodedBody}`
    : `mailto:?subject=${encodedSubject}&body=${encodedBody}`;

  showToast('✅ Progress Report ready to send!', 'success');
  setTimeout(() => {
    window.location.href = mailtoLink;
  }, 200);
  return true;
}

