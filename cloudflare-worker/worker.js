/**
 * SAHAYAK — Single-URL Cloudflare Worker (API + Static Assets + D1 + Email Transcript)
 *
 * Serves:
 *   - Static frontend from env.ASSETS (frontend/sahayak-ui)
 *   - /api/health
 *   - /api/users/sync, /api/users/me (Firebase ID token verified via WebCrypto RS256)
 *   - /api/applications, /api/applications/my, /api/applications/:id, /api/applications/:id/document
 *   - /api/applications/explain-field, /api/applications/validate (uses env.GEMINI_API_KEY)
 *   - /api/voice-field/classify (multilingual bare names & numbers: en, hi, ml, ta, te, kn)
 *
 * Optional Secrets:
 *   - RESEND_API_KEY + EMAIL_FROM (recommended for confirmation emails with answer transcript)
 *   - BREVO_API_KEY + EMAIL_FROM (alternative email provider)
 *   - GEMINI_API_KEY (optional AI field explanation/validation)
 */

const FIREBASE_PROJECT_ID = 'sahayak-87847';
const JWKS_URL = 'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com';
const EXPECTED_ISS = `https://securetoken.google.com/${FIREBASE_PROJECT_ID}`;

const LANGUAGE_LABELS = {
  'en-IN': 'English',
  'hi-IN': 'Hindi (हिन्दी)',
  'kn-IN': 'Kannada (ಕನ್ನಡ)',
  'ta-IN': 'Tamil (தமிழ்)',
  'te-IN': 'Telugu (తెలుగు)',
  'ml-IN': 'Malayalam (മലയാളം)'
};

const FIELD_LABELS = {
  fullName: 'Full Name',
  fatherName: "Father's / Guardian's Name",
  phone: 'Mobile Number',
  pinCode: 'PIN Code',
  dateOfBirth: 'Date of Birth',
  address: 'Address',
  occupation: 'Occupation',
  familyMembers: 'Family Members'
};

const VALID_MODES = new Set(['blind', 'lowVision', 'deaf', 'none']);

const TTS_LANG_MAP = {
  'en-IN': 'en', 'en': 'en',
  'hi-IN': 'hi', 'hi': 'hi',
  'kn-IN': 'kn', 'kn': 'kn',
  'ta-IN': 'ta', 'ta': 'ta',
  'te-IN': 'te', 'te': 'te',
  'ml-IN': 'ml', 'ml': 'ml'
};

const INDIC_DIGIT_MAP = {
  '०': '0', '१': '1', '२': '2', '३': '3', '४': '4', '५': '5', '६': '6', '७': '7', '८': '8', '९': '9',
  '൦': '0', '൧': '1', '൨': '2', '൩': '3', '൪': '4', '൫': '5', '൬': '6', '൭': '7', '൮': '8', '൯': '9',
  '௦': '0', '௧': '1', '௨': '2', '௩': '3', '௪': '4', '௫': '5', '௬': '6', '௭': '7', '௮': '8', '௯': '9',
  '౦': '0', '౧': '1', '౨': '2', '౩': '3', '౪': '4', '౫': '5', '౬': '6', '౭': '7', '౮': '8', '౯': '9',
  '೦': '0', '೧': '1', '೨': '2', '೩': '3', '೪': '4', '೫': '5', '೬': '6', '೭': '7', '೮': '8', '೯': '9'
};

const SPOKEN_DIGIT_MAP = {
  zero: '0', oh: '0', one: '1', two: '2', three: '3', four: '4', five: '5', six: '6', seven: '7', eight: '8', nine: '9',
  'शून्य': '0', 'जीरो': '0', 'एक': '1', 'दो': '2', 'तीन': '3', 'चार': '4', 'पांच': '5', 'पाँच': '5', 'छह': '6', 'छः': '6', 'सात': '7', 'आठ': '8', 'नौ': '9',
  shunya: '0', ek: '1', do: '2', teen: '3', char: '4', chaar: '4', paanch: '5', panch: '5', chhe: '6', saat: '7', aath: '8', nau: '9',
  'പൂജ്യം': '0', 'ഒന്ന്': '1', 'രണ്ട്': '2', 'മൂന്ന്': '3', 'നാല്': '4', 'അഞ്ച്': '5', 'ആറ്': '6', 'ഏഴ്': '7', 'എട്ട്': '8', 'ഒമ്പത്': '9', 'ഒൻപത്': '9',
  poojyam: '0', onnu: '1', randu: '2', moonnu: '3', naalu: '4', anchu: '5', aaru: '6', ezhu: '7', ettu: '8', ombathu: '9',
  'பூஜ்ஜியம்': '0', 'பூஜ்யம்': '0', 'ஒன்று': '1', 'ஒன்னு': '1', 'இரண்டு': '2', 'ரெண்டு': '2', 'மூன்று': '3', 'மூணு': '3', 'நான்கு': '4', 'நாலு': '4', 'ஐந்து': '5', 'அஞ்சு': '5', 'ஆறு': '6', 'ஏழு': '7', 'எட்டு': '8', 'ஒன்பது': '9',
  poojjiyam: '0', ondru: '1', irandu: '2', rendu: '2', moondru: '3', naanku: '4', aindhu: '5', onbadhu: '9',
  'సున్నా': '0', 'ఒకటి': '1', 'రెండు': '2', 'మూడు': '3', 'నాలుగు': '4', 'ఐదు': '5', 'ఆరు': '6', 'ఏడు': '7', 'ఎనిమిది': '8', 'తొమ్మిది': '9',
  sunna: '0', okati: '1', moodu: '3', naalugu: '4', aidu: '5', edu: '7', enimidi: '8', tommidi: '9',
  'ಸೊನ್ನೆ': '0', 'ಒಂದು': '1', 'ಎರಡು': '2', 'ಮೂರು': '3', 'ನಾಲ್ಕು': '4', 'ಐದು': '5', 'ಆರು': '6', 'ಏಳು': '7', 'ಎಂಟು': '8', 'ಒಂಬತ್ತು': '9',
  sonne: '0', ondu: '1', eradu: '2', mooru: '3', naalku: '4', elu: '7', entu: '8', ombattu: '9'
};

const AMOUNT_CARDINALS = {
  one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
  twelve: 12, fifteen: 15, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90,
  'एक': 1, 'दो': 2, 'तीन': 3, 'चार': 4, 'पांच': 5, 'पाँच': 5, 'छह': 6, 'सात': 7, 'आठ': 8, 'नौ': 9, 'दस': 10,
  'डेढ़': 1.5, 'ढाई': 2.5, 'बारह': 12, 'पंद्रह': 15, 'बीस': 20, 'पच्चीस': 25, 'पचास': 50,
  ek: 1, do: 2, teen: 3, char: 4, paanch: 5, das: 10, dedh: 1.5, dhai: 2.5, pachaas: 50,
  'ഒരു': 1, 'ഒന്ന്': 1, 'രണ്ട്': 2, 'മൂന്ന്': 3, 'നാല്': 4, 'അഞ്ച്': 5, 'ആറ്': 6, 'ഏഴ്': 7, 'എട്ട്': 8, 'പത്ത്': 10, 'ഒന്നര': 1.5, 'രണ്ടര': 2.5, 'അമ്പതിനായിരം': 50000,
  'ஒரு': 1, 'ஒன்று': 1, 'இரண்டு': 2, 'ரெண்டு': 2, 'மூன்று': 3, 'நான்கு': 4, 'ஐந்து': 5, 'ஆறு': 6, 'ஏழு': 7, 'எட்டு': 8, 'பத்து': 10, 'ஒன்றரை': 1.5, 'இரண்டரை': 2.5, 'ஐம்பதாயிரம்': 50000,
  'ఒక': 1, 'ఒకటి': 1, 'రెండు': 2, 'మూడు': 3, 'నాలుగు': 4, 'ఐదు': 5, 'ఆరు': 6, 'ఏడు': 7, 'ఎనిమిది': 8, 'పది': 10, 'యాభై': 50
};

const AMOUNT_SCALES = {
  hundred: 100, thousand: 1000, k: 1000, lakh: 100000, lakhs: 100000, lac: 100000, crore: 10000000, crores: 10000000,
  'सौ': 100, 'हजार': 1000, 'हज़ार': 1000, 'लाख': 100000, 'करोड़': 10000000, hazaar: 1000,
  'ആയിരം': 1000, 'ലക്ഷം': 100000, 'കോടി': 10000000, laksham: 100000,
  'ஆயிரம்': 1000, 'லட்சம்': 100000, 'கோடி': 10000000, latcham: 100000,
  'వేలు': 1000, 'లక్ష': 100000, 'లక్షలు': 100000, 'కోటి': 10000000, laksha: 100000, lakshalu: 100000
};

let jwksCache = { keys: [], expiresAt: 0 };

function randomHex(bytes) {
  const arr = new Uint8Array(bytes);
  crypto.getRandomValues(arr);
  return Array.from(arr, (b) => b.toString(16).padStart(2, '0')).join('');
}

function isValidId(id) {
  return typeof id === 'string' && /^[a-f0-9]{24}$/i.test(id);
}

function isPlainObject(v) {
  return Boolean(v) && typeof v === 'object' && !Array.isArray(v);
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[char]));
}

function jsonResponse(data, status = 200, corsHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...corsHeaders
    }
  });
}

function getCorsHeaders(request, env) {
  const origin = request.headers.get('Origin') || '';
  const allowedRaw = env.FRONTEND_ORIGIN || '';
  const allowedList = allowedRaw.split(',').map((o) => o.trim()).filter(Boolean);
  const reqOrigin = new URL(request.url).origin;

  const isAllowed = !origin || origin === reqOrigin || allowedList.includes(origin);
  if (!isAllowed) return null;

  return {
    'Access-Control-Allow-Origin': origin || reqOrigin,
    'Access-Control-Allow-Methods': 'GET, POST, PUT, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Credentials': 'true',
    'Vary': 'Origin'
  };
}

function bytesToBase64(bytes) {
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

function base64UrlToBytes(input) {
  const padded = input.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(input.length / 4) * 4, '=');
  const bin = atob(padded);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

function decodeBase64UrlJson(input) {
  const bytes = base64UrlToBytes(input);
  return JSON.parse(new TextDecoder().decode(bytes));
}

async function getFirebaseJwks() {
  const now = Date.now();
  if (jwksCache.keys.length && now < jwksCache.expiresAt) return jwksCache.keys;

  const res = await fetch(JWKS_URL);
  if (!res.ok) throw new Error(`Failed to fetch Firebase public keys (${res.status})`);
  const data = await res.json();
  const cc = res.headers.get('Cache-Control') || '';
  const maxAgeMatch = cc.match(/max-age=(\d+)/i);
  const ttlMs = maxAgeMatch ? Number(maxAgeMatch[1]) * 1000 : 3600 * 1000;

  jwksCache = { keys: Array.isArray(data.keys) ? data.keys : [], expiresAt: now + ttlMs };
  return jwksCache.keys;
}

async function verifyFirebaseIdToken(token, env) {
  const projectId = env.FIREBASE_PROJECT_ID || FIREBASE_PROJECT_ID;
  const expectedIss = `https://securetoken.google.com/${projectId}`;

  const parts = String(token || '').split('.');
  if (parts.length !== 3) throw new Error('Malformed JWT');
  const [headerB64, payloadB64, sigB64] = parts;

  const header = decodeBase64UrlJson(headerB64);
  if (header.alg !== 'RS256' || !header.kid) throw new Error('Unsupported JWT algorithm');

  const keys = await getFirebaseJwks();
  const jwk = keys.find((k) => k.kid === header.kid);
  if (!jwk) throw new Error('Unknown signing key');

  const cryptoKey = await crypto.subtle.importKey(
    'jwk',
    jwk,
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
    false,
    ['verify']
  );

  const signedData = new TextEncoder().encode(`${headerB64}.${payloadB64}`);
  const signature = base64UrlToBytes(sigB64);
  const valid = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', cryptoKey, signature, signedData);
  if (!valid) throw new Error('Invalid JWT signature');

  const payload = decodeBase64UrlJson(payloadB64);
  const nowSec = Math.floor(Date.now() / 1000);
  if (payload.aud !== projectId) throw new Error('Invalid audience');
  if (payload.iss !== expectedIss) throw new Error('Invalid issuer');
  if (!payload.sub || typeof payload.sub !== 'string') throw new Error('Missing subject');
  if (typeof payload.exp !== 'number' || payload.exp <= nowSec) throw new Error('Token expired');
  if (typeof payload.iat !== 'number' || payload.iat > nowSec + 60) throw new Error('Invalid issued-at');

  return {
    uid: payload.sub,
    email: payload.email || null,
    email_verified: Boolean(payload.email_verified),
    name: payload.name || null,
    phone_number: payload.phone_number || null
  };
}

function buildTranscriptEntries(answers = {}, language = '') {
  const entries = [];
  const safe = isPlainObject(answers) ? answers : {};
  const specificLabel = typeof safe.specificLabel === 'string' && safe.specificLabel.trim()
    ? safe.specificLabel.trim()
    : 'Certificate Detail';

  for (const key of ['fullName', 'fatherName', 'phone', 'specific']) {
    if (safe[key] !== undefined && safe[key] !== null && String(safe[key]).trim() !== '') {
      entries.push([key === 'specific' ? specificLabel : (FIELD_LABELS[key] || key), String(safe[key]).trim()]);
    }
  }
  for (const [key, value] of Object.entries(safe)) {
    if (key === 'specificLabel' || ['fullName', 'fatherName', 'phone', 'specific'].includes(key)) continue;
    if (value === undefined || value === null || String(value).trim() === '') continue;
    const label = FIELD_LABELS[key] || key.replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase());
    entries.push([label, String(value).trim()]);
  }
  if (language) {
    entries.push(['Language Selected', LANGUAGE_LABELS[language] || String(language)]);
  }
  return entries;
}

function buildConfirmationEmail({ name, certificateType, referenceNumber, answers = {}, language = '' }) {
  const timestamp = new Date().toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    dateStyle: 'medium',
    timeStyle: 'short'
  });
  const safeName = escapeHtml(name || 'Applicant');
  const safeCert = escapeHtml(certificateType || 'Application');
  const safeRef = escapeHtml(referenceNumber || 'Not available');
  const safeTime = escapeHtml(timestamp);
  const safeSubjectRef = String(referenceNumber || 'Confirmation').replace(/[\r\n]+/g, ' ').trim();

  const transcript = buildTranscriptEntries(answers, language);
  const textTranscript = transcript.length
    ? transcript.map(([l, v]) => `- ${l}: ${v}`).join('\n')
    : '- (No form answers recorded)';

  const htmlRows = transcript.length
    ? transcript.map(([l, v]) => `<tr><th style="text-align:left;padding:10px 12px;border-bottom:1px solid #e2e8f0;color:#475569;font-size:13px;width:42%;background:#f8fafc;">${escapeHtml(l)}</th><td style="text-align:left;padding:10px 12px;border-bottom:1px solid #e2e8f0;color:#0f172a;font-size:14px;word-break:break-word;">${escapeHtml(v)}</td></tr>`).join('')
    : '<tr><td style="padding:12px;color:#64748b;">No form answers recorded.</td></tr>';

  const subject = `SAHAYAK Application Confirmation — ${safeSubjectRef}`;
  const text = `Hello ${name || 'Applicant'},\n\nYour application has been successfully submitted and confirmed through SAHAYAK.\n\nAPPLICATION DETAILS\n- Application Type: ${certificateType || 'Application'}\n- Reference Number: ${referenceNumber || 'Not available'}\n- Submitted On: ${timestamp}\n\nTRANSCRIPT OF YOUR ANSWERS\n${textTranscript}\n\nDemo acknowledgement only. Not an official government certificate.\n\nThank you for using SAHAYAK.`;

  const html = `<!DOCTYPE html><html><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0"></head><body style="margin:0;padding:0;background:#f4f6fa;font-family:Arial,Helvetica,sans-serif;"><div style="max-width:620px;margin:30px auto;background:#fff;border-radius:14px;overflow:hidden;border:1px solid #e5e7eb;"><div style="background:#172554;padding:28px 30px;color:#fff;"><h1 style="margin:0;font-size:26px;">SAHAYAK</h1><p style="margin:8px 0 0;color:#cbd5e1;font-size:14px;">Your Digital Government Assistance Portal</p></div><div style="padding:30px;color:#1f2937;"><h2 style="margin-top:0;color:#172554;">Application Submitted &amp; Confirmed</h2><p style="font-size:15px;">Hello <strong>${safeName}</strong>,</p><p style="font-size:15px;color:#475569;">Your application has been recorded through SAHAYAK. Below is your confirmation and transcript of your answers.</p><div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:18px;margin:20px 0;"><p style="margin:6px 0;"><strong>Application Type:</strong> ${safeCert}</p><p style="margin:6px 0;"><strong>Reference Number:</strong> <span style="font-size:18px;color:#1d4ed8;font-weight:bold;">${safeRef}</span></p><p style="margin:6px 0;"><strong>Submitted On:</strong> ${safeTime}</p></div><p style="margin:22px 0 8px;font-size:12px;font-weight:bold;letter-spacing:.08em;color:#64748b;">TRANSCRIPT OF YOUR ANSWERS</p><table style="width:100%;border-collapse:collapse;border:1px solid #e2e8f0;margin-bottom:20px;">${htmlRows}</table><div style="background:#fff7ed;border-left:4px solid #f59e0b;padding:14px;border-radius:5px;"><p style="margin:0;font-size:13px;color:#9a3412;"><strong>Important:</strong> Demo acknowledgement only — not an official government certificate.</p></div></div><div style="background:#f8fafc;border-top:1px solid #e5e7eb;padding:18px;text-align:center;font-size:12px;color:#64748b;">© ${new Date().getFullYear()} SAHAYAK</div></div></body></html>`;

  return { subject, text, html };
}

function parseSender(rawFrom) {
  const s = String(rawFrom || '').trim();
  const m = s.match(/^([^<]+)<([^>]+)>$/);
  if (m) return { name: m[1].trim() || 'SAHAYAK', email: m[2].trim() };
  return { name: 'SAHAYAK', email: s || 'onboarding@resend.dev' };
}

async function sendConfirmationEmail(env, params) {
  if (!params.to || !params.emailVerified) {
    return { sent: false, reason: 'A verified Google account email is required' };
  }

  const from = env.EMAIL_FROM || 'SAHAYAK <onboarding@resend.dev>';
  const parsedFrom = parseSender(from);
  const { subject, text, html } = buildConfirmationEmail(params);

  // Prefer Brevo when configured (delivers to any recipient with a single verified sender, no custom domain needed)
  const brevoKey = String(env.BREVO_API_KEY || '').trim();
  if (brevoKey) {
    if (brevoKey.startsWith('xsmtpsib-')) {
      return {
        sent: false,
        reason: 'Wrong Brevo key type: you pasted an SMTP key (xsmtpsib-...). Generate a v3 API key (xkeysib-...) under Brevo → SMTP & API → API Keys and update BREVO_API_KEY in Cloudflare.'
      };
    }
    const res = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        'api-key': brevoKey,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        sender: { name: parsedFrom.name, email: parsedFrom.email },
        to: [{ email: params.to, name: params.name || 'Applicant' }],
        subject,
        textContent: text,
        htmlContent: html
      })
    });
    if (!res.ok) {
      const detail = (await res.text().catch(() => '')).slice(0, 180);
      if (res.status === 401) {
        return {
          sent: false,
          reason: 'Brevo rejected BREVO_API_KEY (401 Key not found). Paste a valid Brevo v3 API key (starts with xkeysib-) in Cloudflare → Workers → sahayak → Variables and Secrets.'
        };
      }
      if (res.status === 400 && /sender/i.test(detail)) {
        return {
          sent: false,
          reason: `Brevo rejected sender (${parsedFrom.email}). Verify ${parsedFrom.email} under Brevo → Senders & IP → Senders.`
        };
      }
      throw new Error(`Brevo failed (${res.status}): ${detail}`);
    }
    return { sent: true, provider: 'brevo' };
  }

  const resendKey = String(env.RESEND_API_KEY || '').trim();
  if (resendKey) {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ from, to: [params.to], subject, text, html })
    });
    if (!res.ok) {
      const detail = (await res.text().catch(() => '')).slice(0, 220);
      if (res.status === 403 && detail.includes('only send testing emails')) {
        return {
          sent: false,
          reason: 'Resend sandbox sender (onboarding@resend.dev) only delivers to the owner email. Verify a domain in Resend or add BREVO_API_KEY to send to all users. You can download your transcript below.'
        };
      }
      throw new Error(`Resend failed (${res.status}): ${detail}`);
    }
    return { sent: true, provider: 'resend' };
  }

  return { sent: false, reason: 'Email provider is not configured (set BREVO_API_KEY or RESEND_API_KEY secret)' };
}

function toAsciiDigits(text) {
  return String(text || '').replace(/[०-९൦-൯௦-௯౦-౯೦-೯]/g, (ch) => INDIC_DIGIT_MAP[ch] || ch);
}

function classifyVoiceText(rawText) {
  const text = String(rawText || '').trim();
  const ascii = toAsciiDigits(text);
  const compact = ascii.replace(/[\s\-()]+/g, '');

  // Phone number
  if (compact.startsWith('+91') && compact.length === 13 && /^[6-9]\d{9}$/.test(compact.slice(3))) {
    return { input: text, predicted_field: 'phone', confidence: 0.99, normalized_value: compact.slice(3), source: 'rule+normalized' };
  }
  if (/^[6-9]\d{9}$/.test(compact)) {
    return { input: text, predicted_field: 'phone', confidence: 0.99, normalized_value: compact, source: 'rule+normalized' };
  }
  if (/^91[6-9]\d{9}$/.test(compact)) {
    return { input: text, predicted_field: 'phone', confidence: 0.99, normalized_value: compact.slice(2), source: 'rule+normalized' };
  }

  // Spoken digits
  const toks = ascii.toLowerCase().replace(/(?<!\d)\.(?!\d)/g, ' ').replace(/[,!?;:()]/g, ' ').split(/\s+/).filter(Boolean);
  let digitStr = '';
  let allDigits = toks.length > 0;
  for (const tok of toks) {
    if (tok === '+91') continue;
    if (/^\d+$/.test(tok)) digitStr += tok;
    else if (SPOKEN_DIGIT_MAP[tok] !== undefined) digitStr += SPOKEN_DIGIT_MAP[tok];
    else { allDigits = false; break; }
  }
  if (allDigits && digitStr) {
    if (/^[6-9]\d{9}$/.test(digitStr)) {
      return { input: text, predicted_field: 'phone', confidence: 0.99, normalized_value: digitStr, source: 'rule+normalized' };
    }
    if (/^[1-8]\d{5}$/.test(digitStr)) {
      return { input: text, predicted_field: 'pin_code', confidence: 0.96, normalized_value: digitStr, source: 'rule+normalized' };
    }
  }

  // PIN code vs round annual income (6 digits)
  if (/^\d{6}$/.test(compact)) {
    const val = Number(compact);
    if (val >= 100000 && val % 5000 === 0) {
      return { input: text, predicted_field: 'annual_income', confidence: 0.92, normalized_value: compact, source: 'rule+normalized' };
    }
    if (/^[1-8]/.test(compact)) {
      return { input: text, predicted_field: 'pin_code', confidence: 0.95, normalized_value: compact, source: 'rule+normalized' };
    }
  }

  // Spoken or formatted Indian amount
  const noComma = ascii.replace(/(?<=\d),(?=\d)/g, '');
  let total = 0;
  let current = 0;
  let hasScale = false;
  for (const tok of toks) {
    if (/^\d+(\.\d+)?$/.test(tok)) current += Number(tok);
    else if (AMOUNT_CARDINALS[tok] !== undefined) {
      const v = AMOUNT_CARDINALS[tok];
      if (v >= 1000) total += v;
      else current += v;
    } else if (AMOUNT_SCALES[tok] !== undefined) {
      total += (current || 1) * AMOUNT_SCALES[tok];
      current = 0;
      hasScale = true;
    }
  }
  if (hasScale && total + current >= 100) {
    return { input: text, predicted_field: 'annual_income', confidence: 0.98, normalized_value: String(Math.round(total + current)), source: 'rule+normalized' };
  }
  if (/[₹,]|rs\.?|inr|rupees?/i.test(ascii)) {
    const numOnly = noComma.replace(/[₹\s]|rs\.?|inr|rupees?/gi, '');
    if (/^\d+(\.\d{1,2})?$/.test(numOnly)) {
      return { input: text, predicted_field: 'annual_income', confidence: 0.98, normalized_value: String(Math.round(Number(numOnly))), source: 'rule+normalized' };
    }
  }

  // Bare date
  const dm = ascii.match(/^(\d{1,2})\s*[/\-.]\s*(\d{1,2})\s*[/\-.]\s*(\d{4})$/);
  if (dm) {
    const norm = `${dm[1].padStart(2, '0')}/${dm[2].padStart(2, '0')}/${dm[3]}`;
    return { input: text, predicted_field: 'date_of_birth', confidence: 0.99, normalized_value: norm, source: 'rule+normalized' };
  }

  // Small count
  if (/^\d{1,2}$/.test(compact) && Number(compact) >= 1 && Number(compact) <= 20) {
    return { input: text, predicted_field: 'family_members', confidence: 0.95, normalized_value: compact, source: 'rule+normalized' };
  }

  // Default bare name
  return {
    input: text,
    predicted_field: 'full_name',
    confidence: 0.85,
    normalized_value: text.replace(/[.!?,;:\s]+$/g, ''),
    source: 'heuristic'
  };
}

function mapApplicationRow(row) {
  if (!row) return null;
  let answers = {};
  try { answers = JSON.parse(row.answers_json || '{}'); } catch {}
  return {
    _id: row.id,
    userId: row.user_id,
    formType: row.form_type,
    language: row.language,
    answers,
    status: row.status,
    referenceNumber: row.reference_number,
    confirmationEmailSentAt: row.confirmation_email_sent_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

function mapUserRow(row) {
  if (!row) return null;
  return {
    _id: row.id,
    firebaseUid: row.firebase_uid,
    name: row.name,
    email: row.email,
    phone: row.phone,
    preferredLanguage: row.preferred_language,
    accessibilityMode: row.accessibility_mode,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

async function readJsonBody(request) {
  try {
    return await request.json();
  } catch {
    throw Object.assign(new Error('Invalid JSON request body'), { status: 400 });
  }
}

async function requireAuth(request, env) {
  const header = request.headers.get('Authorization') || '';
  if (!header.startsWith('Bearer ')) {
    throw Object.assign(new Error('No token provided'), { status: 401 });
  }
  const token = header.slice(7).trim();
  if (!token) {
    throw Object.assign(new Error('No token provided'), { status: 401 });
  }
  try {
    return await verifyFirebaseIdToken(token, env);
  } catch (err) {
    console.warn(JSON.stringify({ event: 'auth_failed', message: err.message }));
    throw Object.assign(new Error('Invalid or expired token'), { status: 401 });
  }
}

async function handleApi(request, env, url, corsHeaders) {
  const method = request.method.toUpperCase();
  const pathname = url.pathname;

  if (method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: corsHeaders });
  }

  if (pathname === '/api/health' && method === 'GET') {
    return jsonResponse({
      status: 'ok',
      service: 'SAHAYAK API',
      database: env.DB ? 'cloudflare-d1 (ready)' : 'missing-d1-binding'
    }, 200, corsHeaders);
  }

  if (pathname === '/api/tts' && method === 'GET') {
    const rawLang = (url.searchParams.get('lang') || 'en-IN').trim();
    const tl = TTS_LANG_MAP[rawLang];
    if (!tl) return jsonResponse({ message: 'Unsupported language' }, 400, corsHeaders);
    const text = (url.searchParams.get('text') || '').trim().slice(0, 200);
    if (!text) return jsonResponse({ message: 'Text is required' }, 400, corsHeaders);

    const ttsUrl = `https://translate.googleapis.com/translate_tts?ie=UTF-8&client=tw-ob&tl=${encodeURIComponent(tl)}&q=${encodeURIComponent(text)}`;
    const upstream = await fetch(ttsUrl, {
      headers: { 'User-Agent': 'Mozilla/5.0' }
    });
    if (!upstream.ok) {
      return jsonResponse({ message: 'TTS audio unavailable' }, 502, corsHeaders);
    }
    const audio = await upstream.arrayBuffer();
    return new Response(audio, {
      status: 200,
      headers: {
        'Content-Type': 'audio/mpeg',
        'Cache-Control': 'public, max-age=86400',
        ...corsHeaders
      }
    });
  }

  if (pathname === '/api/stt' && method === 'POST') {
    if (!env.AI) {
      return jsonResponse({ success: false, message: 'Cloud speech recognition (AI binding) is not configured' }, 503, corsHeaders);
    }
    const rawLang = (url.searchParams.get('lang') || 'en-IN').trim();
    const whisperLang = TTS_LANG_MAP[rawLang] || 'en';
    const buffer = await request.arrayBuffer();
    if (!buffer || buffer.byteLength === 0) {
      return jsonResponse({ success: false, message: 'Audio data is required' }, 400, corsHeaders);
    }
    if (buffer.byteLength > 4 * 1024 * 1024) {
      return jsonResponse({ success: false, message: 'Audio clip is too large (max 4 MB)' }, 400, corsHeaders);
    }
    const SCRIPT_PROMPTS = {
      en: 'Names and numbers in English.',
      hi: 'नाम और संख्याएँ हिन्दी देवनागरी लिपि में।',
      kn: 'ಹೆಸರುಗಳು ಮತ್ತು ಸಂಖ್ಯೆಗಳು ಕನ್ನಡ ಲಿಪಿಯಲ್ಲಿ.',
      ta: 'பெயர்கள் மற்றும் எண்கள் தமிழ் எழுத்தில்.',
      te: 'పేర్లు మరియు సంఖ్యలు తెలుగు లిపిలో.',
      ml: 'പേരുകളും സംഖ്യകളും മലയാളം ലിപിയിൽ.'
    };
    const base64Audio = bytesToBase64(new Uint8Array(buffer));
    try {
      const result = await env.AI.run('@cf/openai/whisper-large-v3-turbo', {
        audio: base64Audio,
        task: 'transcribe',
        language: whisperLang,
        initial_prompt: SCRIPT_PROMPTS[whisperLang] || SCRIPT_PROMPTS.en,
        vad_filter: false
      });
      const text = String(result?.text || '').trim();
      return jsonResponse({ success: true, text, language: whisperLang }, 200, corsHeaders);
    } catch (sttErr) {
      console.error(JSON.stringify({ event: 'stt_error', lang: whisperLang, size: buffer.byteLength, contentType: request.headers.get('Content-Type') || '', message: sttErr.message }));
      return jsonResponse({ success: false, message: 'Could not process audio clip. Please speak clearly and try again.' }, 422, corsHeaders);
    }
  }

  if (pathname === '/api/voice-field/classify' && method === 'POST') {
    const body = await readJsonBody(request);
    const text = typeof body?.text === 'string' ? body.text.trim() : '';
    if (!text) return jsonResponse({ success: false, message: 'Text is required' }, 400, corsHeaders);
    if (text.length > 1000) return jsonResponse({ success: false, message: 'Text must be 1000 characters or fewer' }, 400, corsHeaders);
    return jsonResponse({ success: true, ...classifyVoiceText(text) }, 200, corsHeaders);
  }

  // Protected routes below
  const user = await requireAuth(request, env);

  if (!env.DB) {
    return jsonResponse({ message: 'Database binding (DB) is not configured' }, 503, corsHeaders);
  }

  if (pathname === '/api/users/sync' && method === 'POST') {
    const body = await readJsonBody(request);
    const now = new Date().toISOString();
    const existing = await env.DB.prepare('SELECT * FROM users WHERE firebase_uid = ?').bind(user.uid).first();
    const name = user.name || (typeof body?.name === 'string' && body.name.trim()) || existing?.name || 'SAHAYAK User';
    const preferredLanguage = typeof body?.preferredLanguage === 'string' && body.preferredLanguage.trim()
      ? body.preferredLanguage.trim()
      : (existing?.preferred_language || 'en-IN');
    const accessibilityMode = VALID_MODES.has(body?.accessibilityMode)
      ? body.accessibilityMode
      : (existing?.accessibility_mode || 'none');

    if (!existing) {
      const id = randomHex(12);
      await env.DB.prepare(
        'INSERT INTO users (id, firebase_uid, name, email, phone, preferred_language, accessibility_mode, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
      ).bind(id, user.uid, name, user.email, user.phone_number, preferredLanguage, accessibilityMode, now, now).run();
    } else {
      await env.DB.prepare(
        'UPDATE users SET name = ?, email = ?, phone = ?, preferred_language = ?, accessibility_mode = ?, updated_at = ? WHERE firebase_uid = ?'
      ).bind(name, user.email, user.phone_number, preferredLanguage, accessibilityMode, now, user.uid).run();
    }
    const updated = await env.DB.prepare('SELECT * FROM users WHERE firebase_uid = ?').bind(user.uid).first();
    return jsonResponse({ user: mapUserRow(updated) }, 200, corsHeaders);
  }

  if (pathname === '/api/users/me' && method === 'GET') {
    const row = await env.DB.prepare('SELECT * FROM users WHERE firebase_uid = ?').bind(user.uid).first();
    if (!row) return jsonResponse({ message: 'Profile not found' }, 404, corsHeaders);
    return jsonResponse({ user: mapUserRow(row) }, 200, corsHeaders);
  }

  if (pathname === '/api/applications' && method === 'POST') {
    const body = await readJsonBody(request);
    const formType = typeof body?.formType === 'string' ? body.formType.trim() : '';
    if (!formType) return jsonResponse({ message: 'formType is required' }, 400, corsHeaders);
    const language = typeof body?.language === 'string' && body.language.trim() ? body.language.trim() : 'en-IN';
    const answers = isPlainObject(body?.answers) ? body.answers : {};
    const id = randomHex(12);
    const now = new Date().toISOString();

    await env.DB.prepare(
      'INSERT INTO applications (id, user_id, form_type, language, answers_json, status, reference_number, confirmation_email_sent_at, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, NULL, NULL, ?, ?)'
    ).bind(id, user.uid, formType, language, JSON.stringify(answers), 'in_progress', now, now).run();

    const row = await env.DB.prepare('SELECT * FROM applications WHERE id = ?').bind(id).first();
    return jsonResponse(mapApplicationRow(row), 201, corsHeaders);
  }

  if (pathname === '/api/applications/my' && method === 'GET') {
    const { results } = await env.DB.prepare(
      'SELECT * FROM applications WHERE user_id = ? ORDER BY created_at DESC'
    ).bind(user.uid).all();
    return jsonResponse({ applications: (results || []).map(mapApplicationRow) }, 200, corsHeaders);
  }

  const docMatch = pathname.match(/^\/api\/applications\/([^/]+)\/document$/);
  if (docMatch && method === 'GET') {
    const id = docMatch[1];
    if (!isValidId(id)) return new Response('Invalid application ID', { status: 400 });
    const row = await env.DB.prepare('SELECT * FROM applications WHERE id = ? AND user_id = ?').bind(id, user.uid).first();
    if (!row) return new Response('Application not found', { status: 404 });
    const app = mapApplicationRow(row);
    const rowsHtml = buildTranscriptEntries(app.answers, app.language)
      .map(([k, v]) => `<tr><th>${escapeHtml(k)}</th><td>${escapeHtml(v)}</td></tr>`).join('');
    const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>SAHAYAK application receipt</title><style>body{font:16px Arial,sans-serif;background:#f4f6fb;padding:32px;color:#172033}.sheet{max-width:760px;margin:auto;background:#fff;padding:32px;border-radius:16px}table{width:100%;border-collapse:collapse;margin:16px 0}th,td{text-align:left;padding:12px;border-bottom:1px solid #ddd}button{padding:12px 18px;cursor:pointer}</style></head><body><div class="sheet"><h1>SAHAYAK application receipt</h1><p>Certificate: <strong>${escapeHtml(app.formType)}</strong></p><p>Reference: <strong>${escapeHtml(app.referenceNumber || app._id)}</strong></p><p>Status: ${escapeHtml(app.status)}</p><table>${rowsHtml}</table><button onclick="window.print()">Print / Save PDF</button><p><small>Demo acknowledgement only. Not an official government certificate.</small></p></div></body></html>`;
    return new Response(html, { status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8', ...corsHeaders } });
  }

  const updateMatch = pathname.match(/^\/api\/applications\/([^/]+)$/);
  if (updateMatch && method === 'PUT') {
    const id = updateMatch[1];
    if (!isValidId(id)) return jsonResponse({ message: 'Invalid application ID' }, 400, corsHeaders);
    const body = await readJsonBody(request);
    const existingRow = await env.DB.prepare('SELECT * FROM applications WHERE id = ? AND user_id = ?').bind(id, user.uid).first();
    if (!existingRow) return jsonResponse({ message: 'Application not found' }, 404, corsHeaders);
    if (existingRow.status === 'completed') return jsonResponse({ message: 'This application is already submitted' }, 409, corsHeaders);

    const existingApp = mapApplicationRow(existingRow);
    let nextAnswers = existingApp.answers;
    if (body?.answers !== undefined) {
      if (!isPlainObject(body.answers)) return jsonResponse({ message: 'answers must be an object' }, 400, corsHeaders);
      nextAnswers = { ...existingApp.answers, ...body.answers };
    }
    const nextLanguage = typeof body?.language === 'string' && body.language.trim() ? body.language.trim() : existingApp.language;
    const now = new Date().toISOString();

    let nextStatus = existingApp.status;
    let nextRef = existingApp.referenceNumber;
    let emailResult = { sent: false, reason: 'Application saved as draft' };
    let emailSentAt = existingApp.confirmationEmailSentAt;

    if (body?.status === 'completed') {
      nextStatus = 'completed';
      nextRef = `KIN-${randomHex(4).toUpperCase()}`;
      await env.DB.prepare(
        'UPDATE applications SET answers_json = ?, language = ?, status = ?, reference_number = ?, updated_at = ? WHERE id = ? AND user_id = ?'
      ).bind(JSON.stringify(nextAnswers), nextLanguage, nextStatus, nextRef, now, id, user.uid).run();

      try {
        emailResult = await sendConfirmationEmail(env, {
          to: user.email,
          emailVerified: user.email_verified,
          name: user.name,
          certificateType: existingApp.formType,
          referenceNumber: nextRef,
          answers: nextAnswers,
          language: nextLanguage
        });
        if (emailResult.sent) {
          emailSentAt = new Date().toISOString();
          await env.DB.prepare('UPDATE applications SET confirmation_email_sent_at = ? WHERE id = ?').bind(emailSentAt, id).run();
        }
      } catch (emailErr) {
        console.error(JSON.stringify({ event: 'email_failed', message: emailErr.message }));
        emailResult = { sent: false, reason: 'Email could not be sent. Check email provider configuration.' };
      }
    } else if (body?.status !== undefined && body.status !== 'in_progress') {
      return jsonResponse({ message: 'Invalid status value' }, 400, corsHeaders);
    } else {
      await env.DB.prepare(
        'UPDATE applications SET answers_json = ?, language = ?, updated_at = ? WHERE id = ? AND user_id = ?'
      ).bind(JSON.stringify(nextAnswers), nextLanguage, now, id, user.uid).run();
    }

    const updated = await env.DB.prepare('SELECT * FROM applications WHERE id = ?').bind(id).first();
    return jsonResponse({ application: mapApplicationRow(updated), email: emailResult }, 200, corsHeaders);
  }

  return jsonResponse({ message: 'API route not found' }, 404, corsHeaders);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname.startsWith('/api/')) {
      const corsHeaders = getCorsHeaders(request, env);
      if (!corsHeaders) {
        return jsonResponse({ message: 'Origin is not allowed by CORS' }, 403);
      }
      try {
        return await handleApi(request, env, url, corsHeaders);
      } catch (err) {
        const status = Number.isInteger(err.status) ? err.status : 500;
        if (status >= 500) {
          console.error(JSON.stringify({ event: 'worker_error', path: url.pathname, message: err.message }));
        }
        return jsonResponse({ message: status >= 500 ? 'Unexpected server error' : err.message }, status, corsHeaders);
      }
    }

    if (env.ASSETS) {
      if (url.pathname === '/' || url.pathname === '/login') {
        const loginUrl = new URL('/login.html', request.url);
        return env.ASSETS.fetch(new Request(loginUrl.toString(), request));
      }
      if (url.pathname === '/app' || url.pathname === '/home') {
        const appUrl = new URL('/index.html', request.url);
        return env.ASSETS.fetch(new Request(appUrl.toString(), request));
      }
      return env.ASSETS.fetch(request);
    }
    return new Response('Static assets binding missing', { status: 500 });
  }
};
