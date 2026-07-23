import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { initializeApp } from "firebase/app";

// From Firebase Console → Project Settings → General → Your apps → Web
// app — a *different*, public-by-design config than the backend's Admin
// SDK service-account key (that one verifies tokens server-side and must
// never reach the browser; this one only identifies which Firebase
// project to talk to — security is enforced by Firebase's own rules and
// authorized-domains list, not by keeping this secret).
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

export const firebaseApp = initializeApp(firebaseConfig);
export const firebaseAuth = getAuth(firebaseApp);
export const googleProvider = new GoogleAuthProvider();
