/**
 * ============================================================================
 * SHUBHAM DIGITAL STUDIO — SETUP README & EDIT-ME CONFIGURATION
 * ============================================================================
 * HOW TO CONFIGURE FIREBASE FOR PRODUCTION:
 * 1. Open Firebase Console (https://console.firebase.google.com) -> Create or select your project.
 * 2. Enable Cloud Firestore: Build -> Firestore Database -> Create database.
 * 3. Enable Authentication Sign-In Methods:
 *    - Build -> Authentication -> Sign-in method -> Enable "Google" (for customers).
 *    - Build -> Authentication -> Sign-in method -> Enable "Email/Password" (for Admin Panel).
 * 4. Create the Studio Admin User (DO NOT put the password in code):
 *    - Authentication -> Users -> Add user
 *    - Email: use the exact ADMIN_EMAIL value set below (admin@shubhamdigitalstudio.com)
 *    - Password: set a strong private password directly in Firebase Console.
 * 5. Paste the contents of `firestore.rules` into Firestore Database -> Rules -> Publish.
 * 6. Add your live website domain(s) under:
 *    Authentication -> Settings -> Authorized domains (e.g. yourdomain.com, localhost).
 * ============================================================================
 */

// ----------------------------------------------------------------------------
// EDIT-ME VARIABLES
// ----------------------------------------------------------------------------

// WhatsApp number that receives new studio orders (country code + number, no '+' or spaces)
export const OWNER_WHATSAPP = '9779844039386';

// Admin Panel login username (typed into /admin — never asks for email in the UI)
export const ADMIN_USERNAME = 'Shubham_Gupta';

// Internal admin email mapped silently to ADMIN_USERNAME (never shown in UI)
export const ADMIN_EMAIL = 'admin@shubhamdigitalstudio.com';

// TEMPORARY MAINTENANCE MODE:
// Keeps the public website blocked with "We're Upgrading Our Experience. We'll Be Back Soon."
// Owner/Admin login (/admin) and authenticated owner preview stay fully active.
// Set to false ONLY when the owner explicitly authorizes public launch.
export const MAINTENANCE_MODE = true;

/**
 * Paste your real Firebase Web App config keys here when deploying outside AI Studio.
 * Leave the placeholder values untouched to automatically use `firebase-applet-config.json`.
 */
export const firebaseConfig = {
  apiKey: 'PASTE_YOUR_FIREBASE_API_KEY',
  authDomain: 'PASTE_YOUR_PROJECT_ID.firebaseapp.com',
  projectId: 'PASTE_YOUR_PROJECT_ID',
  storageBucket: 'PASTE_YOUR_PROJECT_ID.firebasestorage.app',
  messagingSenderId: 'PASTE_YOUR_MESSAGING_SENDER_ID',
  appId: 'PASTE_YOUR_APP_ID',
  firestoreDatabaseId: '(default)',
};
