const express = require('express');
const router = express.Router();
const verifyFirebaseToken = require('../middleware/verifyFirebaseToken');
const controller = require('../controllers/user.Controller');

router.use(verifyFirebaseToken);
router.post('/sync', controller.syncProfile);
router.get('/me', controller.getProfile);

module.exports = router;
