const express = require('express');
const router = express.Router();

const { classifyField } = require('../controllers/voiceFieldController');

router.post('/classify', classifyField);

module.exports = router;