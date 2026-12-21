// Firebase Admin SDK — lazy initialization (server-side only)
// Only initializes when first called, not at build time
import { getApps, initializeApp, cert, App } from "firebase-admin/app";
import { getAuth, Auth } from "firebase-admin/auth";
import { getFirestore, Firestore } from "firebase-admin/firestore";

function getAdminApp(): App {
  const apps = getApps();
  if (apps.length > 0) return apps[0];

  const privateKey = process.env.FIREBASE_ADMIN_PRIVATE_KEY;
  const projectId = process.env.FIREBASE_ADMIN_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_ADMIN_CLIENT_EMAIL;

  // In build/test environments without real credentials, skip init gracefully
  if (!privateKey || !projectId || !clientEmail ||
      privateKey === "-----BEGIN PRIVATE KEY-----\nyour_key\n-----END PRIVATE KEY-----\n") {
    // Return a stub — actual calls will fail with a clear error
    throw new Error(
      "Firebase Admin credentials not configured. Set FIREBASE_ADMIN_PROJECT_ID, " +
      "FIREBASE_ADMIN_CLIENT_EMAIL, and FIREBASE_ADMIN_PRIVATE_KEY in .env.local"
    );
  }

  return initializeApp({
    credential: cert({
      projectId,
      clientEmail,
      privateKey: privateKey.replace(/\\n/g, "\n"),
    }),
  });
}

export function getAdminAuth(): Auth {
  return getAuth(getAdminApp());
}

export function getAdminDb(): Firestore {
  return getFirestore(getAdminApp());
}

// Lazy accessors — only resolve credentials at request time
export const adminAuth = { get value() { return getAdminAuth(); } };
export const adminDb = { get value() { return getAdminDb(); } };
