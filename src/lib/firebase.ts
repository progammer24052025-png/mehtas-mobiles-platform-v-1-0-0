import { initializeApp, getApps, getApp, FirebaseApp } from "firebase/app";
import { getAuth, Auth } from "firebase/auth";
import { getDatabase, Database } from "firebase/database";
import { getStorage, FirebaseStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  databaseURL: process.env.NEXT_PUBLIC_FIREBASE_DATABASE_URL,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID
};

// Firebase throws when initialized without a valid config (e.g. during a build
// where the environment variables are not present). Defer that failure to the
// call site instead of crashing every page that imports this module.
const isConfigured = Boolean(firebaseConfig.apiKey && firebaseConfig.projectId);

let firebaseApp: FirebaseApp | undefined;

if (isConfigured) {
  firebaseApp = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
} else if (typeof window === "undefined") {
  console.warn(
    "Firebase is not configured. Set the NEXT_PUBLIC_FIREBASE_* environment variables to enable data access."
  );
}

// The casts keep existing consumers unchanged; every data accessor already
// checks its binding before use.
const app = firebaseApp as FirebaseApp;
const auth = (firebaseApp ? getAuth(firebaseApp) : undefined) as Auth;
const db = (firebaseApp ? getDatabase(firebaseApp) : undefined) as Database;
const storage = (firebaseApp ? getStorage(firebaseApp) : undefined) as FirebaseStorage;

export { app, auth, db, storage };
