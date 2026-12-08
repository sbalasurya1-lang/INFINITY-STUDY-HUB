import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import fileConfig from '../../firebase-applet-config.json';

/**
 * Firebase settings. Values set in the host (VITE_FIREBASE_*) win over firebase-applet-config.json,
 * so you can point the site at your OWN Firebase project without editing code. See docs/GOOGLE_SIGNIN.md.
 */
const env = (import.meta as any).env || {};
const firebaseConfig = {
  ...fileConfig,
  apiKey: env.VITE_FIREBASE_API_KEY || (fileConfig as any).apiKey,
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN || (fileConfig as any).authDomain,
  projectId: env.VITE_FIREBASE_PROJECT_ID || (fileConfig as any).projectId,
  appId: env.VITE_FIREBASE_APP_ID || (fileConfig as any).appId,
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET || (fileConfig as any).storageBucket,
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID || (fileConfig as any).messagingSenderId,
};

export const firebaseApp = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
export const auth = getAuth(firebaseApp);
export const googleAuthProvider = new GoogleAuthProvider();
googleAuthProvider.setCustomParameters({ prompt: 'select_account' });
