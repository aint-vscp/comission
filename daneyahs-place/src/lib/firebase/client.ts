/**
 * Firebase Client Configuration
 * Initialize Firebase for client-side usage
 */

import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import { getFirestore, type Firestore } from 'firebase/firestore';
import { getAuth, type Auth } from 'firebase/auth';
import { getStorage, type FirebaseStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || 'demo-api-key',
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || 'demo.firebaseapp.com',
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || 'demo-project',
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || 'demo.appspot.com',
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || '000000000000',
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || '1:000000000000:web:0000000000000000',
};

// Check if we're in a build/development environment without real credentials
const isConfigured = process.env.NEXT_PUBLIC_FIREBASE_API_KEY && 
                     process.env.NEXT_PUBLIC_FIREBASE_API_KEY !== 'demo-api-key';

interface FirebaseServices {
  app: FirebaseApp | null;
  db: Firestore | null;
  auth: Auth | null;
  storage: FirebaseStorage | null;
  isConfigured: boolean;
}

let firebaseServices: FirebaseServices | null = null;

function initializeFirebase(): FirebaseServices {
  // During build time or when not configured, return null services
  if (typeof window === 'undefined' && !isConfigured) {
    return {
      app: null,
      db: null,
      auth: null,
      storage: null,
      isConfigured: false,
    };
  }

  try {
    const app = !getApps().length ? initializeApp(firebaseConfig) : getApps()[0];
    
    return {
      app,
      db: getFirestore(app),
      auth: getAuth(app),
      storage: getStorage(app),
      isConfigured: true,
    };
  } catch (error) {
    console.warn('Firebase initialization failed:', error);
    return {
      app: null,
      db: null,
      auth: null,
      storage: null,
      isConfigured: false,
    };
  }
}

// Lazy initialization
function getFirebaseServices(): FirebaseServices {
  if (!firebaseServices) {
    firebaseServices = initializeFirebase();
  }
  return firebaseServices;
}

// Export getters that lazily initialize
export const getDb = () => getFirebaseServices().db;
export const getAuthInstance = () => getFirebaseServices().auth;
export const getStorageInstance = () => getFirebaseServices().storage;
export const getApp = () => getFirebaseServices().app;
export const isFirebaseConfigured = () => getFirebaseServices().isConfigured;

// For backward compatibility - these will be null during build
export const db = null as Firestore | null;
export const auth = null as Auth | null;
export const storage = null as FirebaseStorage | null;
export const firebaseApp = null as FirebaseApp | null;
