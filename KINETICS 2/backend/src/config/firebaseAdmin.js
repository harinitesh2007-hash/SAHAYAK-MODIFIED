const fs = require('fs');
const path = require('path');
const { initializeApp, cert, applicationDefault, getApps } = require('firebase-admin/app');
const { getAuth } = require('firebase-admin/auth');

let initError = null;

function buildCredential() {
  const inline = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  if (inline) {
    return cert(JSON.parse(inline));
  }

  const configuredPath = process.env.GOOGLE_APPLICATION_CREDENTIALS;
  if (configuredPath) {
    const absolutePath = path.resolve(__dirname, '../../', configuredPath);
    if (!fs.existsSync(absolutePath)) {
      throw new Error(`Firebase service account file not found: ${absolutePath}. Set GOOGLE_APPLICATION_CREDENTIALS.`);
    }
    const raw = fs.readFileSync(absolutePath, 'utf8');
    return cert(JSON.parse(raw));
  }

  return applicationDefault();
}

function ensureFirebaseApp() {
  if (getApps().length) return true;
  try {
    initializeApp({ credential: buildCredential() });
    initError = null;
    return true;
  } catch (error) {
    initError = error;
    return false;
  }
}

ensureFirebaseApp();

module.exports = {
  isFirebaseConfigured: () => getApps().length > 0,
  getInitError: () => initError,
  verifyIdToken: async (token) => {
    if (!ensureFirebaseApp()) {
      const err = new Error(initError?.message || 'Firebase Admin is not configured');
      err.code = 'FIREBASE_NOT_CONFIGURED';
      throw err;
    }
    return getAuth().verifyIdToken(token);
  }
};

