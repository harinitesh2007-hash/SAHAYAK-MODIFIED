const fs = require('fs');
const path = require('path');
const express = require('express');
const cors = require('cors');
const { getDbStatus } = require('./config/localDb');
const userRoutes = require('./routes/userRoutes');
const applicationRoutes = require('./routes/applicationRoutes');
const voiceFieldRoutes = require('./routes/voiceFieldRoutes');

const app = express();
const allowedOrigins = (process.env.FRONTEND_ORIGIN || 'http://localhost:5500,http://127.0.0.1:5500,http://localhost:8080,http://localhost:5000,http://127.0.0.1:5000')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    const corsError = new Error('Origin is not allowed by CORS');
    corsError.status = 403;
    return callback(corsError);
  },
  credentials: true
}));
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'KINETICS API',
    database: getDbStatus()
  });
});

const TTS_LANG_MAP = {
  'en-IN': 'en', en: 'en',
  'hi-IN': 'hi', hi: 'hi',
  'kn-IN': 'kn', kn: 'kn',
  'ta-IN': 'ta', ta: 'ta',
  'te-IN': 'te', te: 'te',
  'ml-IN': 'ml', ml: 'ml'
};

app.get('/api/tts', async (req, res) => {
  try {
    const tl = TTS_LANG_MAP[String(req.query.lang || 'en-IN').trim()];
    if (!tl) return res.status(400).json({ message: 'Unsupported language' });
    const text = String(req.query.text || '').trim().slice(0, 200);
    if (!text) return res.status(400).json({ message: 'Text is required' });

    const ttsUrl = `https://translate.googleapis.com/translate_tts?ie=UTF-8&client=tw-ob&tl=${encodeURIComponent(tl)}&q=${encodeURIComponent(text)}`;
    const upstream = await fetch(ttsUrl, {
      headers: { 'User-Agent': 'Mozilla/5.0' },
      signal: AbortSignal.timeout(10000)
    });
    if (!upstream.ok) return res.status(502).json({ message: 'TTS audio unavailable' });

    const audio = Buffer.from(await upstream.arrayBuffer());
    res.set('Content-Type', 'audio/mpeg');
    res.set('Cache-Control', 'public, max-age=86400');
    return res.send(audio);
  } catch (err) {
    console.error('TTS proxy error:', err.message);
    return res.status(502).json({ message: 'TTS audio unavailable' });
  }
});

app.use('/api/users', userRoutes);
app.use('/api/applications', applicationRoutes);
app.use('/api/voice-field', voiceFieldRoutes);

// Return JSON 404 for unknown API routes
app.use('/api', (_req, res) => {
  res.status(404).json({ message: 'API route not found' });
});

// Serve the SAHAYAK frontend from the same origin for single-URL hosting
const frontendDir = path.resolve(__dirname, '../../frontend/sahayak-ui');
if (fs.existsSync(frontendDir)) {
  app.use(express.static(frontendDir, { index: false }));
  app.get(['/', '/login'], (_req, res) => {
    res.sendFile(path.join(frontendDir, 'index.html'));
  });
  app.get(['/app', '/home', '/portal'], (_req, res) => {
    res.sendFile(path.join(frontendDir, 'portal.html'));
  });
}

app.use((err, _req, res, _next) => {
  if (err && err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Invalid JSON request body' });
  }
  const status = err && Number.isInteger(err.status) ? err.status : 500;
  if (status >= 500) {
    console.error(err);
  }
  return res.status(status).json({
    message: status >= 500 ? 'Unexpected server error' : err.message
  });
});

module.exports = app;
