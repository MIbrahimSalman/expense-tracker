import { initializeApp, getApps } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

/**
 * TODO: Replace these placeholder values with your Firebase project config.
 *
 * Steps:
 * 1. Go to https://console.firebase.google.com
 * 2. Create a project (or select existing)
 * 3. Add a Web app to the project
 * 4. Copy the config object here
 * 5. In Firestore → Rules, set read/write to `true` for dev:
 *    allow read, write: if true;
 */
const firebaseConfig = {
  apiKey: 'AIzaSyBwP2XF7cXNV_5S6fDNKPhCZzHoo8pd8hk',
  authDomain: 'expense-tracker-8492e.firebaseapp.com',
  projectId: 'expense-tracker-8492e',
  storageBucket: 'expense-tracker-8492e.firebasestorage.app',
  messagingSenderId: '694950775976',
  appId: '1:694950775976:web:734e5959b0517564f6069d',
};

// Prevent re-initialization during Expo hot-reload
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];

export const db = getFirestore(app);
