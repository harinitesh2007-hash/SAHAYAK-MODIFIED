async function callGemini(prompt) {
  if (!process.env.GEMINI_API_KEY) throw new Error('GEMINI_API_KEY is not configured');
  const model = process.env.GEMINI_MODEL || 'gemini-2.0-flash';
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(process.env.GEMINI_API_KEY)}`;
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
    signal: AbortSignal.timeout(20000)
  });
  if (!response.ok) {
    const detail = await response.text().catch(() => '');
    throw new Error(`Gemini request failed (${response.status}): ${detail.slice(0, 200)}`);
  }
  const data = await response.json();
  return data.candidates?.[0]?.content?.parts?.[0]?.text || 'Could not process this request.';
}

async function explainField(fieldName, language) {
  return callGemini(`Explain the form field "${String(fieldName).slice(0, 120)}" in simple language. Respond in ${String(language).slice(0, 40)} in 1-2 sentences.`);
}

async function validateFormAnswers(answers) {
  const safeAnswers = answers && typeof answers === 'object' && !Array.isArray(answers) ? answers : {};
  return callGemini(`Review this certificate form data for missing or incomplete values. Do not infer facts. Return concise issues, or say all fields look complete. Data: ${JSON.stringify(safeAnswers).slice(0, 5000)}`);
}

module.exports = { explainField, validateFormAnswers };

