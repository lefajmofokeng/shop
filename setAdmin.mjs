import { initializeApp, cert } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { readFileSync } from "fs";

const serviceAccount = JSON.parse(readFileSync("./serviceAccountKey.json", "utf8"));

initializeApp({
  credential: cert(serviceAccount),
});

const auth = getAuth();

// Replace this with the email of the account YOU log in with (your own test account, or a new one you create for yourself)
const ADMIN_EMAIL = "acesshyperion@gmail.com";

const user = await auth.getUserByEmail(ADMIN_EMAIL);
await auth.setCustomUserClaims(user.uid, { platformAdmin: true });

console.log(`✅ ${ADMIN_EMAIL} is now a platform admin.`);