const express = require('express');
const router = express.Router();
const verifyFirebaseToken = require('../middleware/verifyFirebaseToken');
const ctrl = require('../controllers/applicationController');

router.use(verifyFirebaseToken);
router.post('/', ctrl.createApplication);
router.get('/my', ctrl.getMyApplications);
router.put('/:id', ctrl.updateApplication);
router.get('/:id/document', ctrl.getApplicationDocument);
router.post('/explain-field', ctrl.explainFieldHandler);
router.post('/validate', ctrl.validateHandler);

module.exports = router;
