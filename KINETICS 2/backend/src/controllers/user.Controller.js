const localDb = require('../config/localDb');

const VALID_MODES = ['blind', 'lowVision', 'deaf', 'none'];

exports.syncProfile = async (req, res) => {
  try {
    const decoded = req.firebaseUser;
    const body = req.body || {};

    const update = {
      name: decoded.name || (typeof body.name === 'string' && body.name.trim()) || 'KINETICS User',
      email: decoded.email || null,
      phone: decoded.phone_number || null
    };

    if (typeof body.preferredLanguage === 'string' && body.preferredLanguage.trim()) {
      update.preferredLanguage = body.preferredLanguage.trim();
    }

    if (VALID_MODES.includes(body.accessibilityMode)) {
      update.accessibilityMode = body.accessibilityMode;
    }

    const user = localDb.upsertUser(decoded.uid, update, {
      preferredLanguage: 'en-IN',
      accessibilityMode: 'none'
    });
    return res.json({ user });
  } catch (error) {
    console.error('Profile sync error:', error);
    return res.status(500).json({ message: 'Profile sync failed' });
  }
};

exports.getProfile = async (req, res) => {
  try {
    const user = localDb.findUserByFirebaseUid(req.firebaseUser.uid);
    if (!user) return res.status(404).json({ message: 'Profile not found' });
    return res.json({ user });
  } catch (error) {
    console.error('Get profile error:', error);
    return res.status(500).json({ message: 'Could not load profile' });
  }
};


