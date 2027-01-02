/* KINETICS 2 — accessible client */
// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBII6Ya9dy1-X5-usvtEQLiy-ccYLamZ8g",
  authDomain: "sahayak-87847.firebaseapp.com",
  projectId: "sahayak-87847",
  storageBucket: "sahayak-87847.firebasestorage.app",
  messagingSenderId: "639817175690",
  appId: "1:639817175690:web:29aec24a97050c111d1373"
};


const API_URL = window.KINETICS_API_URL || 'http://localhost:5000';
const $ = (id) => document.getElementById(id);

const languageNames = {
  'en-IN': 'English',
  'hi-IN': 'Hindi',
  'kn-IN': 'Kannada',
  'ta-IN': 'Tamil',
  'te-IN': 'Telugu',
  'ml-IN': 'Malayalam'
};

// Name spelling alternatives
const nameVariants = {
  harry: ['Harry', 'Hairy'],
  hairy: ['Harry', 'Hairy'],
  john: ['John', 'Jon'],
  jon: ['John', 'Jon'],
  sean: ['Sean', 'Shawn'],
  shawn: ['Sean', 'Shawn'],
  steven: ['Steven', 'Stephen'],
  stephen: ['Steven', 'Stephen'],
  sarah: ['Sarah', 'Sara'],
  sara: ['Sarah', 'Sara']
};

let currentUser = null;
let idToken = null;
let recognition = null;
let activeVoiceField = null;
let lastRecognitionAlternatives = [];
let lastCertificateType = null;
let isSpeaking = false;
let lastSpeechEndAt = 0;
let speakTimer = null;

// Firebase initialization
if (window.firebase) {
  try {
    firebase.initializeApp(firebaseConfig);
  } catch (error) {
    console.warn('Firebase initialization:', error.message);
  }
}

// Status
function setStatus(message, kind = '') {
  const box = $('statusBox');
  if (!box) return;

  box.textContent = message;
  box.className = `status-line ${kind}`.trim();
}

// API
async function apiFetch(route, options = {}) {
  if (currentUser && typeof currentUser.getIdToken === 'function') {
    idToken = await currentUser.getIdToken();
  }
  if (!idToken) {
    throw new Error('Please sign in with Google first.');
  }

  const response = await fetch(`${API_URL}${route}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`,
      ...(options.headers || {})
    }
  });

  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(payload.message || `Request failed (${response.status})`);
  }

  return payload;
}

// Login
$('loginBtn').addEventListener('click', async () => {
  try {
    const provider = new firebase.auth.GoogleAuthProvider();
    provider.addScope('email');
    await firebase.auth().signInWithPopup(provider);
  } catch (error) {
    setStatus(`Sign-in failed: ${error.message}`, 'error');
  }
});

// Logout
$('logoutBtn').addEventListener('click', () => {
  firebase.auth().signOut();
});

// Authentication state
if (window.firebase) {
  firebase.auth().onAuthStateChanged(async (user) => {
    currentUser = user;

    if (user) {
      idToken = await user.getIdToken();

      $('loginBtn').classList.add('hidden');
      $('logoutBtn').classList.remove('hidden');
      $('signedInBadge').classList.remove('hidden');

      $('signedInBadge').textContent =
        `● ${user.displayName || user.email || 'Signed in'}`;

      setStatus(
        `Signed in as ${user.email}. Your submitted application can be acknowledged by email.`
      );

      try {
        await apiFetch('/api/users/sync', {
          method: 'POST',
          body: JSON.stringify({
            preferredLanguage: $('language').value
          })
        });
      } catch (error) {
        console.warn('Profile sync unavailable:', error.message);
      }
    } else {
      idToken = null;

      $('loginBtn').classList.remove('hidden');
      $('logoutBtn').classList.add('hidden');
      $('signedInBadge').classList.add('hidden');

      setStatus(
        'Sign in with Google to save and submit your application.'
      );
    }
  });
}

// Speech
function speak(text, lang = $('language').value) {
  if (!('speechSynthesis' in window) || recognition) return;
  if (speakTimer) {
    clearTimeout(speakTimer);
    speakTimer = null;
  }
  const wasActive = isSpeaking || window.speechSynthesis.speaking || window.speechSynthesis.pending;
  window.speechSynthesis.cancel();
  if (wasActive) lastSpeechEndAt = Date.now();
  isSpeaking = false;

  const start = () => {
    const utterance = new SpeechSynthesisUtterance(String(text));
    utterance.lang = lang;
    utterance.rate = 0.86;
    utterance.pitch = 1;
    utterance.onstart = () => { isSpeaking = true; };
    utterance.onend = () => { isSpeaking = false; lastSpeechEndAt = Date.now(); };
    utterance.onerror = () => { isSpeaking = false; lastSpeechEndAt = Date.now(); };
    window.speechSynthesis.speak(utterance);
  };

  if (wasActive) {
    speakTimer = setTimeout(() => { speakTimer = null; start(); }, 100);
  } else {
    start();
  }
}

function speakSequence(items, lang = $('language').value) {
  if (!('speechSynthesis' in window)) return;

  window.speechSynthesis.cancel();

  items.forEach((item) => {
    const utterance = new SpeechSynthesisUtterance(item);
    utterance.lang = lang;
    utterance.rate = 0.88;

    window.speechSynthesis.speak(utterance);
  });
}

// Steps
function showStep(step) {
  ['stepService', 'stepDetails', 'stepReview'].forEach(
    (id, index) => {
      $(id).classList.toggle('hidden', index !== step);
    }
  );

  document.querySelectorAll('.side-step').forEach((el, index) => {
    el.classList.toggle('active', index === step);
    el.classList.toggle('done', index < step);
  });

  if (step === 1) {
    speak(
      'Please enter your details. You can use the microphone buttons to speak.'
    );
  }

  if (step === 2) {
    buildReview();
  }
}

$('toDetails').addEventListener('click', () => {
  updateSpecificField();
  showStep(1);
});

$('backService').addEventListener('click', () => showStep(0));
$('backDetails').addEventListener('click', () => showStep(1));

$('toReview').addEventListener('click', () => {
  if (!validateForm()) return;
  showStep(2);
});

$('language').addEventListener('change', () => {
  setStatus(
    `Language set to ${languageNames[$('language').value] || 'English'}.`
  );
});

// Dynamic field
function updateSpecificField() {
  const type = document.querySelector(
    'input[name="certificate"]:checked'
  ).value;

  const labels = {
    'Income Certificate': [
      'Annual family income (₹)',
      'Enter annual income in rupees'
    ],
    'Caste Certificate': [
      'Caste category',
      'e.g. SC, ST, OBC or General'
    ],
    'Birth Certificate': [
      'Place of birth',
      'Enter town, city or hospital'
    ],
    'Domicile Certificate': [
      'Years of residence in the state',
      'e.g. 12'
    ],
    'Life Certificate': [
      'Pension PPO number',
      'Enter PPO number'
    ]
  };

  const [label, placeholder] = labels[type];

  $('specificField').querySelector('label').textContent = label;
  $('specific').placeholder = placeholder;
  if (lastCertificateType !== null && lastCertificateType !== type) {
    $('specific').value = '';
  }
  lastCertificateType = type;
}

document.querySelectorAll(
  'input[name="certificate"]'
).forEach((input) => {
  input.addEventListener('change', updateSpecificField);
});

// Validation
function validateForm() {
  const required = [
    'fullName',
    'fatherName',
    'phone',
    'specific'
  ];

  for (const id of required) {
    if (!$(id).value.trim()) {
      $(id).focus();
      setStatus(
        'Please complete all fields before continuing.',
        'error'
      );
      return false;
    }
  }

  if (!/^[6-9]\d{9}$/.test($('phone').value.trim())) {
    $('phone').focus();

    setStatus(
      'Enter a valid 10-digit Indian mobile number.',
      'error'
    );

    return false;
  }

  return true;
}

// Review
function buildReview() {
  const type = document.querySelector(
    'input[name="certificate"]:checked'
  ).value;

  const detailLabel = $('specificField')
    .querySelector('label')
    .textContent;

  const entries = [
    ['Certificate', type],
    ['Full name', $('fullName').value.trim()],
    ["Father's / guardian's name", $('fatherName').value.trim()],
    ['Mobile number', $('phone').value.trim()],
    [detailLabel, $('specific').value.trim()]
  ];

  $('reviewList').innerHTML = entries.map(
    ([label, value]) =>
      `<div class="review-row">
        <dt>${escapeHtml(label)}</dt>
        <dd>${escapeHtml(value)}</dd>
      </div>`
  ).join('');
}

// HTML escaping
function escapeHtml(value) {
  return String(value).replace(
    /[&<>"']/g,
    (char) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[char])
  );
}

// Application submission
$('applicationForm').addEventListener('submit', async (event) => {
  event.preventDefault();

  if (!validateForm()) {
    showStep(1);
    return;
  }

  if (!currentUser || !idToken) {
    setStatus(
      'Please sign in with Google before submitting. Your application will be linked to your account.',
      'error'
    );

    $('loginBtn').focus();
    return;
  }

  const submit = $('submitBtn');
  submit.disabled = true;
  submit.textContent = 'Submitting…';

  try {
    const formType = document.querySelector(
      'input[name="certificate"]:checked'
    ).value;

    const detailLabel = $('specificField')
      .querySelector('label')
      .textContent;

    const answers = {
      fullName: $('fullName').value.trim(),
      fatherName: $('fatherName').value.trim(),
      phone: $('phone').value.trim(),
      specific: $('specific').value.trim(),
      specificLabel: detailLabel
    };

    const created = await apiFetch('/api/applications', {
      method: 'POST',
      body: JSON.stringify({
        formType,
        language: $('language').value,
        answers
      })
    });

    const result = await apiFetch(
      `/api/applications/${created._id}`,
      {
        method: 'PUT',
        body: JSON.stringify({
          status: 'completed'
        })
      }
    );

    $('applicationForm').classList.add('hidden');
    $('successPanel').classList.remove('hidden');

    $('successText').textContent = result.email?.sent
      ? `A confirmation email has been sent to ${currentUser.email}.`
      : `Your application has been saved under ${currentUser.email}. Email acknowledgement is not active yet: ${result.email?.reason || 'SMTP is not configured.'}`;

    $('referenceBox').textContent =
      `Reference number: ${result.application?.referenceNumber || created._id}`;

    setStatus(
      'Application recorded successfully.',
      'success'
    );

    speak('Your application has been recorded.');
  } catch (error) {
    setStatus(error.message, 'error');
  } finally {
    submit.disabled = false;
    submit.textContent = 'Submit application';
  }
});

// New application
$('newApplication').addEventListener('click', () => {
  $('applicationForm').reset();

  $('applicationForm').classList.remove('hidden');
  $('successPanel').classList.add('hidden');

  updateSpecificField();
  showStep(0);

  setStatus('Ready for a new application.');
});

// Blind mode label reading
document.querySelectorAll(
  'input:not([type="radio"])'
).forEach((input) => {
  input.addEventListener('focus', () => {
    if (document.body.classList.contains('mode-blind')) {
      const label =
        input.labels?.[0]?.textContent ||
        input.getAttribute('aria-label') ||
        'Input field';

      speak(label);
    }
  });
});

// Voice buttons
document.querySelectorAll('[data-voice]').forEach((button) => {
  button.addEventListener('click', () => {
    startVoiceInput(button.dataset.voice);
  });
});

// Voice recognition
function startVoiceInput(fieldId) {
  const SpeechRecognition =
    window.SpeechRecognition ||
    window.webkitSpeechRecognition;

  if (!SpeechRecognition) {
    setStatus(
      'Voice input is unavailable in this browser. Try Chrome or Edge, or type your answer.',
      'error'
    );
    return;
  }

  // Stop any previous recognition session
  if (recognition) {
    try {
      recognition.abort();
    } catch (_) {}
  }

  // Stop system speech before activating the microphone
  const wasSpeaking = isSpeaking || Boolean('speechSynthesis' in window && (speechSynthesis.speaking || speechSynthesis.pending));
  const msSinceSpeechEnd = Date.now() - lastSpeechEndAt;
  if (speakTimer) {
    clearTimeout(speakTimer);
    speakTimer = null;
  }
  if ('speechSynthesis' in window) {
    speechSynthesis.cancel();
  }
  if (wasSpeaking) lastSpeechEndAt = Date.now();
  isSpeaking = false;

  activeVoiceField = fieldId;
  lastRecognitionAlternatives = [];

  const currentRecognition = new SpeechRecognition();
  recognition = currentRecognition;

  currentRecognition.lang = $('language').value;
  currentRecognition.continuous = false;
  currentRecognition.interimResults = true;
  currentRecognition.maxAlternatives = 5;

  const input = $(fieldId);

  const button = document.querySelector(
    `[data-voice="${fieldId}"]`
  );

  let finalTranscript = '';
  let hasStarted = false;
  let gotResult = false;
  let hadError = false;
  let startWatchdog = null;

  const settleDelayMs = wasSpeaking
    ? 220
    : (msSinceSpeechEnd < 250 ? Math.max(40, 250 - msSinceSpeechEnd) : 40);

  setStatus(
    `Opening microphone for ${
      input.labels?.[0]?.textContent || 'your answer'
    }…`,
    'listening'
  );

  setTimeout(() => {
    if (recognition !== currentRecognition) return;

    try {
      startWatchdog = setTimeout(() => {
        if (recognition === currentRecognition && !hasStarted) {
          if (button) button.classList.remove('recording');
          try { currentRecognition.abort(); } catch (_) {}
          recognition = null;
          setStatus('Microphone took too long to open. Check permissions and try again.', 'error');
        }
      }, 3500);
      currentRecognition.start();
    } catch (error) {
      if (startWatchdog) clearTimeout(startWatchdog);
      if (button) {
        button.classList.remove('recording');
      }

      if (recognition === currentRecognition) {
        recognition = null;
      }

      setStatus(
        'Could not start the microphone. Try again or type your answer.',
        'error'
      );
    }
  }, settleDelayMs);

  currentRecognition.onstart = () => {
    if (recognition !== currentRecognition) return;
    hasStarted = true;
    if (startWatchdog) {
      clearTimeout(startWatchdog);
      startWatchdog = null;
    }
    if (button) button.classList.add('recording');
    setStatus(
      `Listening for ${
        input.labels?.[0]?.textContent || 'your answer'
      }… Speak now.`,
      'listening'
    );
  };

  // Speech recognition results
  currentRecognition.onresult = (event) => {
    let interim = '';
    gotResult = true;

    for (let i = event.resultIndex; i < event.results.length; i++) {
      const result = event.results[i];

      // Save recognition alternatives
      for (let j = 0; j < result.length; j++) {
        const alternative = result[j];

        if (alternative.transcript) {
          lastRecognitionAlternatives.push({
            text: alternative.transcript.trim(),
            confidence: alternative.confidence || 0
          });
        }
      }

      const transcript = result[0].transcript;

      if (result.isFinal) {
        finalTranscript += transcript;
      } else {
        interim += transcript;
      }
    }

    // Display live transcription
    if (interim) {
      setStatus(
        `Hearing: “${interim}”`,
        'listening'
      );
    }

    // Update input with recognized speech
    if (finalTranscript.trim()) {
      input.value = fieldId === 'phone'
        ? finalTranscript.replace(/\D/g, '').slice(0, 10)
        : finalTranscript.trim();

      setStatus(
        `Recognised: “${input.value}”. Check your answer.`,
        'success'
      );
    }
  };

  // Error handling
  currentRecognition.onerror = (event) => {
    hadError = event.error !== 'aborted';
    const messages = {
      'not-allowed':
        'Microphone permission is blocked. Allow microphone access in browser settings.',

      'no-speech':
        'No speech detected. Wait for "Listening…" and speak clearly.',

      'network':
        'Speech recognition requires an internet connection in this browser.',

      'audio-capture':
        'No microphone was detected. Check your input device.',

      'aborted':
        'Voice input stopped.'
    };

    if (event.error !== 'aborted') {
      setStatus(
        messages[event.error] ||
          `Voice input error: ${event.error}. You can type your answer.`,
        'error'
      );
    }
  };

  // Recognition finished
  currentRecognition.onend = () => {
    if (startWatchdog) {
      clearTimeout(startWatchdog);
      startWatchdog = null;
    }
    if (button) {
      button.classList.remove('recording');
    }

    if (recognition === currentRecognition) {
      recognition = null;
    }

    if (!finalTranscript.trim()) {
      if (!gotResult && !hadError) {
        setStatus('Didn’t catch anything — tap the mic to try again or type your answer.');
      }
      return;
    }

    if (finalTranscript.trim()) {
      input.value = fieldId === 'phone'
        ? finalTranscript.replace(/\D/g, '').slice(0, 10)
        : finalTranscript.trim();

      // Name suggestions for applicant and father/guardian
      if (
        fieldId === 'fullName' ||
        fieldId === 'fatherName'
      ) {
        renderNameSuggestions(
          input.value,
          lastRecognitionAlternatives,
          fieldId
        );
      } else {
        setStatus(
          `Recognised: “${input.value}”. Check your answer before continuing.`,
          'success'
        );
      }
    }
  };
}

// Name confirmation and spelling suggestions
function renderNameSuggestions(raw, alternatives = [], fieldId = 'fullName') {
  const base = String(raw || '').trim();
  const box = $('nameSuggestions');
  const input = $(fieldId);

  if (!box || !input || !base) {
    if (box) {
      box.classList.add('hidden');
      box.innerHTML = '';
    }
    return;
  }

  // Move the shared suggestion box to the active name field's wrapper.
  // This prevents father/guardian suggestions from remaining under Full Name.
  const fieldContainer =
    input.closest('.form-group') ||
    input.closest('.form-field') ||
    input.closest('.field-group') ||
    input.parentElement;

  if (fieldContainer) {
    fieldContainer.appendChild(box);
  }

  const candidates = [];

  function add(value) {
    const cleaned = String(value || '').trim().replace(/[.!?,]+$/g, '');

    if (
      cleaned &&
      !candidates.some(
        item => item.toLowerCase() === cleaned.toLowerCase()
      )
    ) {
      candidates.push(cleaned);
    }
  }

  add(base);

  (Array.isArray(alternatives) ? alternatives : [])
    .slice()
    .sort((a, b) => (b.confidence || 0) - (a.confidence || 0))
    .forEach(item => add(item && item.text));

  (nameVariants[base.toLowerCase()] || []).forEach(add);

  const otherNames = candidates
    .filter(name => name.toLowerCase() !== base.toLowerCase())
    .slice(0, 4);

  const title = fieldId === 'fullName'
    ? 'Confirm applicant name'
    : 'Confirm father / guardian name';

  let html = '<div class="suggestion-title">' + escapeHtml(title) + '</div>';

  html += '<div class="suggestion-option">';
  html += '<button type="button" class="suggestion-choice" id="confirmRecognizedName">✓ Confirm: ' + escapeHtml(base) + '</button>';
  html += '<button type="button" class="suggestion-speak" id="hearRecognizedName">🔊 Hear</button>';
  html += '</div>';

  if (otherNames.length) {
    html += '<div class="suggestion-title">Other possible spellings</div>';

    otherNames.forEach((name, index) => {
      html += '<div class="suggestion-option">';
      html += '<button type="button" class="suggestion-choice" data-name-choice="' + index + '">' + escapeHtml(name) + '</button>';
      html += '<button type="button" class="suggestion-speak" data-name-hear="' + index + '">🔊 Hear</button>';
      html += '</div>';
    });
  }

  html += '<div class="suggestion-option">';
  html += '<button type="button" class="suggestion-choice" id="retryNameRecognition">🎤 Try again</button>';
  html += '</div>';

  box.innerHTML = html;
  box.classList.remove('hidden');

  $('confirmRecognizedName').onclick = () => {
    input.value = base;
    box.classList.add('hidden');
    setStatus('Name confirmed: ' + base, 'success');
  };

  $('hearRecognizedName').onclick = () => speak(base);

  box.querySelectorAll('[data-name-choice]').forEach(button => {
    button.onclick = () => {
      const chosen = otherNames[Number(button.dataset.nameChoice)];

      if (!chosen) return;

      input.value = chosen;
      box.classList.add('hidden');
      setStatus('Name selected: ' + chosen, 'success');
      speak(chosen);
    };
  });

  box.querySelectorAll('[data-name-hear]').forEach(button => {
    button.onclick = () => {
      const name = otherNames[Number(button.dataset.nameHear)];

      if (name) speak(name);
    };
  });

  $('retryNameRecognition').onclick = () => {
    box.classList.add('hidden');
    startVoiceInput(fieldId);
  };
}

// ===============================
// SAHAYAK THEME SYSTEM
// ===============================

(function setupTheme() {
    const themeToggle = document.getElementById('darkModeToggle');
    const themeIcon = document.getElementById('themeIcon');
    const STORAGE_KEY = 'sahayak-theme';

    function getSavedTheme() {
        try {
            return localStorage.getItem(STORAGE_KEY) || 'light';
        } catch {
            return 'light';
        }
    }

    function applyTheme(theme) {
        const isDark = theme === 'dark';

        document.documentElement.setAttribute('data-theme', theme);
        document.body.setAttribute('data-theme', theme);

        if (themeToggle) {
            themeToggle.setAttribute(
                'aria-label',
                isDark ? 'Switch to light mode' : 'Switch to dark mode'
            );

            themeToggle.setAttribute('aria-pressed', String(isDark));
        }

        if (themeIcon) {
            themeIcon.textContent = isDark ? '☀️' : '🌙';
        }

        try {
            localStorage.setItem(STORAGE_KEY, theme);
        } catch (error) {
            console.warn('Theme preference could not be saved.');
        }
    }

    applyTheme(getSavedTheme());

    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            const current =
                document.documentElement.getAttribute('data-theme');

            applyTheme(current === 'dark' ? 'light' : 'dark');
        });
    }
})();

