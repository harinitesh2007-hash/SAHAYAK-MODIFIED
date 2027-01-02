const nodemailer = require('nodemailer');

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

function isEmailConfigured() {
  return Boolean(
    process.env.SMTP_HOST &&
    process.env.SMTP_USER &&
    process.env.SMTP_PASS
  );
}

function buildTranscriptEntries(answers = {}, language = '') {
  const entries = [];
  const safeAnswers = answers && typeof answers === 'object' && !Array.isArray(answers) ? answers : {};
  const specificLabel = typeof safeAnswers.specificLabel === 'string' && safeAnswers.specificLabel.trim()
    ? safeAnswers.specificLabel.trim()
    : 'Certificate Detail';

  const orderedKeys = ['fullName', 'fatherName', 'phone', 'specific'];
  for (const key of orderedKeys) {
    if (safeAnswers[key] !== undefined && safeAnswers[key] !== null && String(safeAnswers[key]).trim() !== '') {
      const label = key === 'specific' ? specificLabel : (FIELD_LABELS[key] || key);
      entries.push([label, String(safeAnswers[key]).trim()]);
    }
  }

  for (const [key, value] of Object.entries(safeAnswers)) {
    if (key === 'specificLabel' || orderedKeys.includes(key)) continue;
    if (value === undefined || value === null || String(value).trim() === '') continue;
    const label = FIELD_LABELS[key] || key.replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase());
    entries.push([label, String(value).trim()]);
  }

  if (language) {
    entries.push(['Language Selected', LANGUAGE_LABELS[language] || String(language)]);
  }

  return entries;
}

function buildConfirmationEmail({
  name,
  certificateType,
  referenceNumber,
  answers = {},
  language = '',
  submittedAt
}) {
  const timestamp = submittedAt || new Date().toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    dateStyle: 'medium',
    timeStyle: 'short'
  });

  const safeName = escapeHtml(name || 'Applicant');
  const safeCertificate = escapeHtml(certificateType || 'Application');
  const safeReference = escapeHtml(referenceNumber || 'Not available');
  const safeTimestamp = escapeHtml(timestamp);
  const safeSubjectRef = String(referenceNumber || 'Confirmation').replace(/[\r\n]+/g, ' ').trim();

  const transcript = buildTranscriptEntries(answers, language);

  const textTranscript = transcript.length
    ? transcript.map(([label, value]) => `- ${label}: ${value}`).join('\n')
    : '- (No form answers recorded)';

  const htmlTranscriptRows = transcript.length
    ? transcript.map(([label, value]) => `
        <tr>
          <th style="text-align:left;padding:10px 12px;border-bottom:1px solid #e2e8f0;color:#475569;font-size:13px;width:42%;background:#f8fafc;">${escapeHtml(label)}</th>
          <td style="text-align:left;padding:10px 12px;border-bottom:1px solid #e2e8f0;color:#0f172a;font-size:14px;word-break:break-word;">${escapeHtml(value)}</td>
        </tr>`).join('')
    : `<tr><td style="padding:12px;color:#64748b;font-size:14px;">No form answers recorded.</td></tr>`;

  const subject = `SAHAYAK Application Confirmation — ${safeSubjectRef}`;

  const text = `
Hello ${name || 'Applicant'},

Your application has been successfully submitted and confirmed through SAHAYAK.

APPLICATION DETAILS
- Application Type: ${certificateType || 'Application'}
- Reference Number: ${referenceNumber || 'Not available'}
- Submitted On: ${timestamp}

TRANSCRIPT OF YOUR ANSWERS
${textTranscript}

Please keep your reference number safe for future tracking.

This is a confirmation acknowledgement from the SAHAYAK demonstration portal.
It does not represent official government approval or certificate issuance.

Thank you for using SAHAYAK.
  `.trim();

  const html = `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
  </head>

  <body style="margin:0;padding:0;background:#f4f6fa;font-family:Arial,Helvetica,sans-serif;">

    <div style="max-width:620px;margin:30px auto;background:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #e5e7eb;">

      <!-- Header -->
      <div style="background:#172554;padding:28px 30px;color:#ffffff;">
        <h1 style="margin:0;font-size:26px;letter-spacing:1px;">
          SAHAYAK
        </h1>

        <p style="margin:8px 0 0;color:#cbd5e1;font-size:14px;">
          Your Digital Government Assistance Portal
        </p>
      </div>

      <!-- Main content -->
      <div style="padding:30px;color:#1f2937;">

        <h2 style="margin-top:0;color:#172554;">
          Application Submitted &amp; Confirmed
        </h2>

        <p style="font-size:15px;line-height:1.7;">
          Hello <strong>${safeName}</strong>,
        </p>

        <p style="font-size:15px;line-height:1.7;color:#475569;">
          Your application has been successfully recorded through SAHAYAK.
          Below is your confirmation summary along with a complete transcript of your submitted answers.
        </p>

        <!-- Application summary -->
        <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:20px;margin:22px 0;">

          <p style="margin:0 0 12px;font-size:12px;font-weight:bold;letter-spacing:0.08em;color:#64748b;">
            CONFIRMATION SUMMARY
          </p>

          <p style="margin:8px 0;font-size:15px;">
            <strong>Application Type:</strong> ${safeCertificate}
          </p>

          <p style="margin:8px 0;font-size:15px;">
            <strong>Reference Number:</strong>
            <span style="font-size:18px;color:#1d4ed8;font-weight:bold;">
              ${safeReference}
            </span>
          </p>

          <p style="margin:8px 0;font-size:15px;">
            <strong>Submitted On:</strong> ${safeTimestamp}
          </p>

        </div>

        <!-- Answer transcript -->
        <p style="margin:24px 0 10px;font-size:12px;font-weight:bold;letter-spacing:0.08em;color:#64748b;">
          TRANSCRIPT OF YOUR ANSWERS
        </p>
        <table style="width:100%;border-collapse:collapse;border:1px solid #e2e8f0;border-radius:10px;overflow:hidden;margin-bottom:22px;">
          ${htmlTranscriptRows}
        </table>

        <p style="font-size:14px;line-height:1.7;color:#475569;">
          Please keep this email and your reference number safe. They may be required
          when reviewing your submission or contacting support.
        </p>

        <div style="background:#fff7ed;border-left:4px solid #f59e0b;padding:14px;margin:22px 0;border-radius:5px;">
          <p style="margin:0;font-size:13px;color:#9a3412;line-height:1.6;">
            <strong>Important:</strong> This email confirms that your
            application was recorded in the SAHAYAK demonstration portal.
            It is not an official government approval, certificate,
            or guarantee of application processing.
          </p>
        </div>

        <p style="font-size:15px;line-height:1.7;">
          Thank you for using <strong>SAHAYAK</strong>.
        </p>

      </div>

      <!-- Footer -->
      <div style="background:#f8fafc;border-top:1px solid #e5e7eb;padding:20px;text-align:center;">

        <p style="margin:0;font-size:12px;color:#64748b;">
          Automated confirmation email — please do not reply directly.
        </p>

        <p style="margin:8px 0 0;font-size:12px;color:#94a3b8;">
          © ${new Date().getFullYear()} SAHAYAK
        </p>

      </div>

    </div>

  </body>
  </html>
  `;

  return { subject, text, html, transcript };
}

async function sendApplicationConfirmation({
  to,
  emailVerified,
  name,
  certificateType,
  referenceNumber,
  answers = {},
  language = ''
}) {
  if (!isEmailConfigured()) {
    return {
      sent: false,
      reason: 'SMTP is not configured'
    };
  }

  if (!to || !emailVerified) {
    return {
      sent: false,
      reason: 'A verified Google account email is required'
    };
  }

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: String(process.env.SMTP_SECURE || 'false').toLowerCase() === 'true',

    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    },

    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000
  });

  const { subject, text, html } = buildConfirmationEmail({
    name,
    certificateType,
    referenceNumber,
    answers,
    language
  });

  try {
    await transporter.sendMail({
      from: process.env.SMTP_FROM || process.env.SMTP_USER,
      to,
      subject,
      text,
      html
    });

    console.log(`Confirmation email sent to ${to}`);

    return {
      sent: true
    };

  } catch (error) {
    console.error('Email sending failed:', error.message);

    return {
      sent: false,
      reason: error.message
    };

  } finally {
    transporter.close();
  }
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[char]));
}

module.exports = {
  isEmailConfigured,
  buildTranscriptEntries,
  buildConfirmationEmail,
  sendApplicationConfirmation
};


