const adminAuth = require('../config/firebaseAdmin');

const verifyFirebaseToken = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'No token provided' });
  }

  const idToken = authHeader.slice(7).trim();
  if (!idToken) {
    return res.status(401).json({ message: 'No token provided' });
  }

  try {
    const decodedToken = await adminAuth.verifyIdToken(idToken);
    req.firebaseUser = decodedToken;
    next();
  } catch (err) {
    if (err.code === 'FIREBASE_NOT_CONFIGURED') {
      console.error('Firebase Admin unavailable:', err.message);
      return res.status(503).json({ message: 'Authentication service is not configured' });
    }
    console.warn('Firebase token verification failed:', err.message);
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
};

module.exports = verifyFirebaseToken;
