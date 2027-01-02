const { classifyVoiceField } = require('../services/voiceFieldService');

const MAX_TEXT_LENGTH = 1000;

async function classifyField(req, res) {
    try {
        const body = req.body || {};
        const text = typeof body.text === 'string' ? body.text.trim() : '';

        if (!text) {
            return res.status(400).json({
                success: false,
                message: 'Text is required'
            });
        }

        if (text.length > MAX_TEXT_LENGTH) {
            return res.status(400).json({
                success: false,
                message: `Text must be ${MAX_TEXT_LENGTH} characters or fewer`
            });
        }

        const result = await classifyVoiceField(text);

        return res.status(200).json({
            success: true,
            ...result
        });

    } catch (error) {
        console.error('Voice field classification error:', error.message);

        return res.status(503).json({
            success: false,
            message: 'Voice field classifier is unavailable'
        });
    }
}

module.exports = { classifyField };
