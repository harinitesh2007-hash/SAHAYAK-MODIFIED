const PYTHON_AI_URL = (process.env.PYTHON_AI_URL || 'http://127.0.0.1:8001').replace(/\/+$/, '');

async function classifyVoiceField(text) {
    const cleaned = typeof text === 'string' ? text.trim() : '';
    if (!cleaned) {
        throw new Error('Text is required for field classification');
    }

    const response = await fetch(`${PYTHON_AI_URL}/predict-field`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ text: cleaned }),
        signal: AbortSignal.timeout(10000)
    });

    if (!response.ok) {
        throw new Error(`Python AI service failed (${response.status})`);
    }

    const data = await response.json();
    if (data && data.error) {
        throw new Error(String(data.error));
    }

    return data;
}

module.exports = { classifyVoiceField };
