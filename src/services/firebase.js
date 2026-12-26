/** تهيئة Firebase في مكان واحد مع إبقاء إصدار SDK الحالي كما هو. */
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js';
import { getAuth } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js';
import { getFirestore } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
import { firebaseConfig, ADMIN_EMAILS } from '../../config.js';

export const configured = Boolean(firebaseConfig?.apiKey && !firebaseConfig.apiKey.startsWith('YOUR'));

let firebaseApp = null;
export let auth = null;
export let db = null;

if (configured) {
  firebaseApp = initializeApp(firebaseConfig);
  auth = getAuth(firebaseApp);
  db = getFirestore(firebaseApp);
}

export const isAdminEmail = email =>
  ADMIN_EMAILS.some(allowed => allowed.toLowerCase() === String(email || '').toLowerCase());

export { firebaseApp };
