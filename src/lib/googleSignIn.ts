/** Real "Sign in with Google" using Firebase Authentication (loaded only when the button is pressed). */
export interface GoogleAccount {
  name: string;
  email: string;
  picture: string;
  uid: string;
}

export class GoogleSignInError extends Error {
  constructor(message: string, public code = 'unknown') { super(message); }
}

export async function signInWithGoogle(): Promise<GoogleAccount> {
  try {
    const [{ auth, googleAuthProvider }, { signInWithPopup }] = await Promise.all([import('./firebase'), import('firebase/auth')]);
    const cred = await signInWithPopup(auth, googleAuthProvider);
    const u = cred.user;
    if (!u.email) throw new GoogleSignInError('Your Google account did not share an email address.', 'no-email');
    return { name: u.displayName || u.email.split('@')[0], email: u.email, picture: u.photoURL || '', uid: u.uid };
  } catch (e: any) {
    if (e instanceof GoogleSignInError) throw e;
    const code = String(e?.code || '');
    const map: Record<string, string> = {
      'auth/popup-closed-by-user': 'The Google window was closed before finishing. Please try again.',
      'auth/cancelled-popup-request': 'Another sign-in window was already open. Please try again.',
      'auth/popup-blocked': 'Your browser blocked the Google window. Allow pop-ups for this site and try again.',
      'auth/unauthorized-domain': 'This website address is not approved for Google sign-in yet. The site owner must add it in Firebase (Authentication, Settings, Authorized domains).',
      'auth/operation-not-allowed': 'Google sign-in is not switched on yet. The site owner must enable it in Firebase (Authentication, Sign-in method, Google).',
      'auth/network-request-failed': 'No internet connection. Please check and try again.',
      'auth/invalid-api-key': 'The Firebase settings are not correct. The site owner needs to check them.',
    };
    throw new GoogleSignInError(map[code] || 'Google sign-in did not work. You can continue with the form below.', code || 'unknown');
  }
}

export async function signOutGoogle(): Promise<void> {
  try {
    const [{ auth }, { signOut }] = await Promise.all([import('./firebase'), import('firebase/auth')]);
    await signOut(auth);
  } catch { /* ignore */ }
}
