const crypto = require('crypto');
const localDb = require('../config/localDb');
const { explainField, validateFormAnswers } = require('../services/aiService');
const { sendApplicationConfirmation } = require('../services/emailService');

function isPlainObject(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

exports.createApplication = async (req, res) => {
  try {
    const body = req.body || {};
    const formType = typeof body.formType === 'string' ? body.formType.trim() : '';
    if (!formType) return res.status(400).json({ message: 'formType is required' });

    const language = typeof body.language === 'string' && body.language.trim() ? body.language.trim() : 'en-IN';
    const answers = isPlainObject(body.answers) ? body.answers : {};

    const application = localDb.createApplication({
      userId: req.firebaseUser.uid,
      formType,
      language,
      answers
    });
    return res.status(201).json(application);
  } catch (error) {
    console.error('Create application:', error);
    return res.status(500).json({ message: 'Could not create application' });
  }
};

exports.updateApplication = async (req, res) => {
  try {
    if (!localDb.isValidId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid application ID' });
    }

    const body = req.body || {};
    const existingApp = localDb.findApplicationByIdAndUser(req.params.id, req.firebaseUser.uid);
    if (!existingApp) return res.status(404).json({ message: 'Application not found' });
    if (existingApp.status === 'completed') return res.status(409).json({ message: 'This application is already submitted' });

    const patch = {};
    if (body.answers !== undefined) {
      if (!isPlainObject(body.answers)) {
        return res.status(400).json({ message: 'answers must be an object' });
      }
      const existingAnswers = isPlainObject(existingApp.answers) ? existingApp.answers : {};
      patch.answers = { ...existingAnswers, ...body.answers };
    }

    if (typeof body.language === 'string' && body.language.trim()) {
      patch.language = body.language.trim();
    }

    let emailResult = { sent: false, reason: 'Application saved as draft' };
    let application;
    if (body.status === 'completed') {
      patch.status = 'completed';
      patch.referenceNumber = `KIN-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
      application = localDb.updateApplicationByIdAndUser(req.params.id, req.firebaseUser.uid, patch);

      try {
        emailResult = await sendApplicationConfirmation({
          to: req.firebaseUser.email,
          emailVerified: req.firebaseUser.email_verified,
          name: req.firebaseUser.name,
          certificateType: application.formType,
          referenceNumber: application.referenceNumber,
          answers: application.answers,
          language: application.language
        });
        if (emailResult.sent) {
          application = localDb.updateApplicationByIdAndUser(req.params.id, req.firebaseUser.uid, {
            confirmationEmailSentAt: new Date().toISOString()
          });
        }
      } catch (emailError) {
        console.error('Confirmation email failed:', emailError.message);
        emailResult = { sent: false, reason: 'Email could not be sent. Configure SMTP and try again.' };
      }
    } else if (body.status !== undefined && body.status !== 'in_progress') {
      return res.status(400).json({ message: 'Invalid status value' });
    } else {
      application = localDb.updateApplicationByIdAndUser(req.params.id, req.firebaseUser.uid, patch);
    }

    return res.json({ application, email: emailResult });
  } catch (error) {
    console.error('Update application:', error);
    return res.status(500).json({ message: 'Could not update application' });
  }
};

exports.getMyApplications = async (req, res) => {
  try {
    const applications = localDb.listApplicationsByUser(req.firebaseUser.uid);
    return res.json({ applications });
  } catch (error) {
    console.error('Get applications:', error);
    return res.status(500).json({ message: 'Could not load applications' });
  }
};

exports.getApplicationDocument = async (req, res) => {
  try {
    if (!localDb.isValidId(req.params.id)) {
      return res.status(400).send('Invalid application ID');
    }

    const application = localDb.findApplicationByIdAndUser(req.params.id, req.firebaseUser.uid);
    if (!application) return res.status(404).send('Application not found');

    const rows = Object.entries(isPlainObject(application.answers) ? application.answers : {}).map(([key, value]) =>
      `<tr><th>${escapeHtml(key)}</th><td>${escapeHtml(value)}</td></tr>`).join('');

    return res.type('html').send(`<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>SAHAYAK application receipt</title>
  <style>
    body{font:16px Arial,sans-serif;background:#f4f6fb;padding:32px;color:#172033}
    .sheet{max-width:760px;margin:auto;background:#fff;padding:32px;border-radius:16px}
    table{width:100%;border-collapse:collapse;margin:16px 0}
    th,td{text-align:left;padding:12px;border-bottom:1px solid #ddd}
    button{padding:12px 18px;cursor:pointer}
  </style>
</head>
<body>
  <div class="sheet">
    <h1>SAHAYAK application receipt</h1>
    <p>Certificate: <strong>${escapeHtml(application.formType)}</strong></p>
    <p>Reference: <strong>${escapeHtml(application.referenceNumber || application._id)}</strong></p>
    <p>Status: ${escapeHtml(application.status)}</p>
    <table>${rows}</table>
    <button onclick="window.print()">Print / Save PDF</button>
    <p><small>Demo acknowledgement only. Not an official government certificate.</small></p>
  </div>
</body>
</html>`);
  } catch (error) {
    console.error('Get application document:', error);
    return res.status(500).send('Could not generate application receipt');
  }
};

exports.explainFieldHandler = async (req, res) => {
  try {
    const body = req.body || {};
    const fieldName = typeof body.fieldName === 'string' ? body.fieldName.trim() : '';
    const language = typeof body.language === 'string' && body.language.trim() ? body.language.trim() : 'English';
    if (!fieldName) return res.status(400).json({ message: 'fieldName is required' });
    return res.json({ explanation: await explainField(fieldName, language) });
  } catch (error) {
    console.error('Explain field error:', error.message);
    return res.status(502).json({ message: 'Explanation service unavailable' });
  }
};

exports.validateHandler = async (req, res) => {
  try {
    const body = req.body || {};
    const answers = isPlainObject(body.answers) ? body.answers : {};
    return res.json({ result: await validateFormAnswers(answers) });
  } catch (error) {
    console.error('Validate answers error:', error.message);
    return res.status(502).json({ message: 'Validation service unavailable' });
  }
};

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
}

