import { initializeApp, getApps, cert, App } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";

console.log("DEBUG - FIREBASE_ADMIN_PROJECT_ID present:", !!process.env.FIREBASE_ADMIN_PROJECT_ID);
console.log("DEBUG - FIREBASE_ADMIN_CLIENT_EMAIL present:", !!process.env.FIREBASE_ADMIN_CLIENT_EMAIL);
console.log("DEBUG - FIREBASE_ADMIN_PRIVATE_KEY_BASE64 present:", !!process.env.FIREBASE_ADMIN_PRIVATE_KEY_BASE64);
console.log("DEBUG - FIREBASE_ADMIN_PRIVATE_KEY_BASE64 length:", process.env.FIREBASE_ADMIN_PRIVATE_KEY_BASE64?.length || 0);

let adminApp: App;

if (!getApps().length) {
  adminApp = initializeApp({
    credential: cert({
      projectId: process.env.FIREBASE_ADMIN_PROJECT_ID,
      clientEmail: process.env.FIREBASE_ADMIN_CLIENT_EMAIL,
      privateKey: process.env.FIREBASE_ADMIN_PRIVATE_KEY_BASE64
        ? Buffer.from(process.env.FIREBASE_ADMIN_PRIVATE_KEY_BASE64, "base64").toString("utf8")
        : process.env.FIREBASE_ADMIN_PRIVATE_KEY?.replace(/\\n/g, "\n"),
    }),
  });
} else {
  adminApp = getApps()[0];
}

export const adminDb = getFirestore(adminApp);