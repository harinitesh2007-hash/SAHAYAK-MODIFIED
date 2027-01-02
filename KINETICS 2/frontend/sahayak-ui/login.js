/* SAHAYAK — login & required preferences page (email taken from Google) */
const firebaseConfig = {
  apiKey: "AIzaSyBII6Ya9dy1-X5-usvtEQLiy-ccYLamZ8g",
  authDomain: "sahayak-87847.firebaseapp.com",
  projectId: "sahayak-87847",
  storageBucket: "sahayak-87847.firebasestorage.app",
  messagingSenderId: "639817175690",
  appId: "1:639817175690:web:29aec24a97050c111d1373"
};

const isSeparateDevServer =
  window.location.protocol === 'file:' ||
  window.location.port === '5500' ||
  window.location.port === '8080';
const API_URL =
  window.SAHAYAK_API_URL ||
  window.KINETICS_API_URL ||
  (isSeparateDevServer ? 'http://localhost:5000' : window.location.origin);

const $ = (id) => document.getElementById(id);

const LOGIN_I18N = {
  'en-IN': {
    asideEyebrow: 'PERSONALIZED ACCESS',
    asideTitle: 'Welcome to <span>SAHAYAK</span>',
    asideDesc: 'Choose your preferred language and accessibility support first, then sign in with Google to start your application.',
    benefit1: 'Voice input & readback in 6 Indian languages',
    benefit2: 'Confirmation email with full answer transcript',
    benefit3: 'Tailored modes for low vision, voice, or visual guidance',
    kicker: 'REQUIRED SETUP',
    heading: 'Set up your account',
    sub: 'Select your language and accessibility preference to continue. Your email is automatically taken from Google.',
    statusDefault: 'Please select both a language and an accessibility option, then click Continue with Google.',
    langLabel: 'Preferred language',
    disabilityLabel: 'Disability / accessibility support',
    modeNoneTitle: 'None / Standard', modeNoneDesc: 'Default visual & voice layout',
    modeBlindTitle: 'Blind / Voice guidance', modeBlindDesc: 'Reads labels & options aloud',
    modeLowTitle: 'Low vision', modeLowDesc: 'Larger text & generous spacing',
    modeDeafTitle: 'Deaf / Hard of hearing', modeDeafDesc: 'Stronger visual status highlights',
    googleBtn: 'Continue with Google →',
    footnote: 'Your verified email is taken automatically from Google to save your application privately and send your answer transcript.',
    errLang: 'Please select your preferred language before continuing.',
    errDisability: 'Please select a disability / accessibility option before continuing.'
  },
  'hi-IN': {
    asideEyebrow: 'व्यक्तिगत सुविधा',
    asideTitle: '<span>SAHAYAK</span> में आपका स्वागत है',
    asideDesc: 'पहले अपनी पसंदीदा भाषा और सुलभता सहायता चुनें, फिर Google से साइन इन करके अपना आवेदन शुरू करें।',
    benefit1: '6 भारतीय भाषाओं में वॉइस इनपुट और ऑडियो सहायता',
    benefit2: 'पूरे उत्तर विवरण के साथ पुष्टि ईमेल',
    benefit3: 'लो विज़न, वॉइस या विज़ुअल गाइडेंस मोड',
    kicker: 'आवश्यक सेटअप',
    heading: 'अपना खाता सेट करें',
    sub: 'आगे बढ़ने के लिए अपनी भाषा और सुलभता विकल्प चुनें। आपका ईमेल अपने आप Google से लिया जाएगा।',
    statusDefault: 'कृपया भाषा और सुलभता विकल्प दोनों चुनें, फिर Google से जारी रखें पर क्लिक करें।',
    langLabel: 'पसंदीदा भाषा',
    disabilityLabel: 'दिव्यांगता / सुलभता सहायता',
    modeNoneTitle: 'कोई नहीं / सामान्य', modeNoneDesc: 'सामान्य दृश्य और वॉइस लेआउट',
    modeBlindTitle: 'नेत्रहीन / वॉइस गाइडेंस', modeBlindDesc: 'लेबल और विकल्प बोलकर सुनाता है',
    modeLowTitle: 'कम दृष्टि', modeLowDesc: 'बड़े अक्षर और अधिक स्पेसिंग',
    modeDeafTitle: 'बधिर / कम सुनने वाले', modeDeafDesc: 'स्पष्ट दृश्य सूचना हाइलाइट्स',
    googleBtn: 'Google से जारी रखें →',
    footnote: 'आपका सत्यापित ईमेल Google से अपने आप लिया जाएगा ताकि आपका आवेदन सुरक्षित रहे और उत्तर विवरण ईमेल हो सके।',
    errLang: 'आगे बढ़ने से पहले कृपया अपनी पसंदीदा भाषा चुनें।',
    errDisability: 'आगे बढ़ने से पहले कृपया दिव्यांगता / सुलभता विकल्प चुनें।'
  },
  'kn-IN': {
    asideEyebrow: 'ವೈಯಕ್ತಿಕ ಪ್ರವೇಶ',
    asideTitle: '<span>SAHAYAK</span> ಗೆ ಸುಸ್ವಾಗತ',
    asideDesc: 'ಮೊದಲು ನಿಮ್ಮ ಆದ್ಯತೆಯ ಭಾಷೆ ಮತ್ತು ಪ್ರವೇಶ ಬೆಂಬಲವನ್ನು ಆಯ್ಕೆಮಾಡಿ, ನಂತರ Google ಮೂಲಕ ಸೈನ್ ಇನ್ ಮಾಡಿ.',
    benefit1: '6 ಭಾರತೀಯ ಭಾಷೆಗಳಲ್ಲಿ ಧ್ವನಿ ಇನ್‌ಪುಟ್ ಮತ್ತು ಓದುವಿಕೆ',
    benefit2: 'ಪೂರ್ಣ ಉತ್ತರಗಳ ವಿವರದೊಂದಿಗೆ ದೃಢೀಕರಣ ಇಮೇಲ್',
    benefit3: 'ಕಡಿಮೆ ದೃಷ್ಟಿ, ಧ್ವನಿ ಅಥವಾ ದೃಶ್ಯ ಮಾರ್ಗದರ್ಶನ ಮೋಡ್‌ಗಳು',
    kicker: 'ಕಡ್ಡಾಯ ಸೆಟಪ್',
    heading: 'ನಿಮ್ಮ ಖಾತೆಯನ್ನು ಹೊಂದಿಸಿ',
    sub: 'ಮುಂದುವರಿಯಲು ಭಾಷೆ ಮತ್ತು ಪ್ರವೇಶ ಆಯ್ಕೆಯನ್ನು ಆರಿಸಿ. ನಿಮ್ಮ ಇಮೇಲ್ ಸ್ವಯಂಚಾಲಿತವಾಗಿ Google ನಿಂದ ಪಡೆಯಲಾಗುತ್ತದೆ.',
    statusDefault: 'ದಯವಿಟ್ಟು ಭಾಷೆ ಮತ್ತು ಪ್ರವೇಶ ಆಯ್ಕೆ ಎರಡನ್ನೂ ಆರಿಸಿ, ನಂತರ Google ಮೂಲಕ ಮುಂದುವರಿಯಿರಿ.',
    langLabel: 'ಆದ್ಯತೆಯ ಭಾಷೆ',
    disabilityLabel: 'ಅಂಗವೈಕಲ್ಯ / ಪ್ರವೇಶ ಬೆಂಬಲ',
    modeNoneTitle: 'ಯಾವುದೂ ಇಲ್ಲ / ಸಾಮಾನ್ಯ', modeNoneDesc: 'ಸಾಮಾನ್ಯ ದೃಶ್ಯ ಮತ್ತು ಧ್ವನಿ ವಿನ್ಯಾಸ',
    modeBlindTitle: 'ದೃಷ್ಟಿಹೀನ / ಧ್ವನಿ ಮಾರ್ಗದರ್ಶನ', modeBlindDesc: 'ಲೇಬಲ್ ಮತ್ತು ಆಯ್ಕೆಗಳನ್ನು ಓದುತ್ತದೆ',
    modeLowTitle: 'ಕಡಿಮೆ ದೃಷ್ಟಿ', modeLowDesc: 'ದೊಡ್ಡ ಅಕ್ಷರಗಳು ಮತ್ತು ವಿಶಾಲ ಅಂತರ',
    modeDeafTitle: 'ಶ್ರವಣದೋಷ / ದೃಶ್ಯ ಮಾರ್ಗದರ್ಶನ', modeDeafDesc: 'ಸ್ಪಷ್ಟ ದೃಶ್ಯ ಸ್ಥಿತಿ ಹೈಲೈಟ್‌ಗಳು',
    googleBtn: 'Google ಮೂಲಕ ಮುಂದುವರಿಯಿರಿ →',
    footnote: 'ನಿಮ್ಮ ಪರಿಶೀಲಿಸಿದ ಇಮೇಲ್ Google ನಿಂದ ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಪಡೆಯಲಾಗುತ್ತದೆ.',
    errLang: 'ದಯವಿಟ್ಟು ಮುಂದುವರಿಯುವ ಮೊದಲು ನಿಮ್ಮ ಭಾಷೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ.',
    errDisability: 'ದಯವಿಟ್ಟು ಮುಂದುವರಿಯುವ ಮೊದಲು ಅಂಗವೈಕಲ್ಯ / ಪ್ರವೇಶ ಆಯ್ಕೆಯನ್ನು ಆರಿಸಿ.'
  },
  'ta-IN': {
    asideEyebrow: 'தனிப்பயன் அணுகல்',
    asideTitle: '<span>SAHAYAK</span> இல் வரவேற்கிறோம்',
    asideDesc: 'முதலில் உங்கள் விருப்ப மொழி மற்றும் அணுகல் ஆதரவைத் தேர்ந்தெடுத்து, பின்னர் Google மூலம் உள்நுழையவும்.',
    benefit1: '6 இந்திய மொழிகளில் குரல் உள்ளீடு மற்றும் வாசிப்பு',
    benefit2: 'முழு பதில்களின் நகலுடன் உறுதிப்படுத்தல் மின்னஞ்சல்',
    benefit3: 'குறைந்த பார்வை, குரல் அல்லது காட்சி வழிகாட்டுதல்',
    kicker: 'கட்டாய அமைப்பு',
    heading: 'உங்கள் கணக்கை அமைக்கவும்',
    sub: 'தொடர மொழி மற்றும் அணுகல் விருப்பத்தைத் தேர்ந்தெடுக்கவும். உங்கள் மின்னஞ்சல் Google இலிருந்து தானாக எடுக்கப்படும்.',
    statusDefault: 'மொழி மற்றும் அணுகல் விருப்பம் இரண்டையும் தேர்ந்தெடுத்து, Google மூலம் தொடரவும்.',
    langLabel: 'விருப்ப மொழி',
    disabilityLabel: 'மாற்றுத்திறன் / அணுகல் ஆதரவு',
    modeNoneTitle: 'இல்லை / சாதாரண', modeNoneDesc: 'இயல்புநிலை காட்சி மற்றும் குரல் அமைப்பு',
    modeBlindTitle: 'பார்வையற்றோர் / குரல் வழிகாட்டுதல்', modeBlindDesc: 'விருப்பங்களை குரலில் வாசிக்கும்',
    modeLowTitle: 'குறைந்த பார்வை', modeLowDesc: 'பெரிய எழுத்துகள் மற்றும் இடைவெளி',
    modeDeafTitle: 'கேள்வித்திறன் குறைபாடு', modeDeafDesc: 'தெளிவான காட்சி அறிவிப்பு சிறப்பம்சங்கள்',
    googleBtn: 'Google மூலம் தொடரவும் →',
    footnote: 'உங்கள் சரிபார்க்கப்பட்ட மின்னஞ்சல் Google இலிருந்து தானாக எடுக்கப்படும்.',
    errLang: 'தொடர்வதற்கு முன் உங்கள் விருப்ப மொழியைத் தேர்ந்தெடுக்கவும்.',
    errDisability: 'தொடர்வதற்கு முன் அணுகல் விருப்பத்தைத் தேர்ந்தெடுக்கவும்.'
  },
  'te-IN': {
    asideEyebrow: 'వ్యక్తిగత యాక్సెస్',
    asideTitle: '<span>SAHAYAK</span> కు స్వాగతం',
    asideDesc: 'ముందుగా మీ భాష మరియు యాక్సెసిబిలిటీ మద్దతును ఎంచుకుని, ఆపై Google తో సైన్ ఇన్ చేయండి.',
    benefit1: '6 భారతీయ భాషలలో వాయిస్ ఇన్‌పుట్ మరియు రీడ్‌బ్యాక్',
    benefit2: 'పూర్తి సమాధానాల ట్రాన్స్‌క్రిప్ట్‌తో నిర్ధారణ ఇమెయిల్',
    benefit3: 'తక్కువ దృష్టి, వాయిస్ లేదా విజువల్ గైడెన్స్ మోడ్‌లు',
    kicker: 'తప్పనిసరి సెటప్',
    heading: 'మీ ఖాతాను సెట్ చేయండి',
    sub: 'కొనసాగడానికి మీ భాష మరియు యాక్సెసిబిలిటీ ఎంపికను ఎంచుకోండి. మీ ఇమెయిల్ Google నుండి ఆటోమేటిక్‌గా తీసుకోబడుతుంది.',
    statusDefault: 'దయచేసి భాష మరియు యాక్సెసిబిలిటీ రెండింటినీ ఎంచుకుని, Google తో కొనసాగండి.',
    langLabel: 'ఇష్టపడే భాష',
    disabilityLabel: 'వైకల్యం / యాక్సెసిబిలిటీ మద్దతు',
    modeNoneTitle: 'ఏదీ లేదు / సాధారణ', modeNoneDesc: 'డిఫాల్ట్ విజువల్ & వాయిస్ లేఅవుట్',
    modeBlindTitle: 'అంధత్వం / వాయిస్ గైడెన్స్', modeBlindDesc: 'లేబుల్స్ మరియు ఎంపికలను చదువుతుంది',
    modeLowTitle: 'తక్కువ దృష్టి', modeLowDesc: 'పెద్ద అక్షరాలు మరియు విశాల స్పేసింగ్',
    modeDeafTitle: 'బధిరులు / విజువల్ గైడెన్స్', modeDeafDesc: 'స్పష్టమైన విజువల్ స్టేటస్ హైలైట్స్',
    googleBtn: 'Google తో కొనసాగండి →',
    footnote: 'మీ ధృవీకరించబడిన ఇమెయిల్ Google నుండి ఆటోమేటిక్‌గా తీసుకోబడుతుంది.',
    errLang: 'కొనసాగే ముందు దయచేసి మీ భాషను ఎంచుకోండి.',
    errDisability: 'కొనసాగే ముందు దయచేసి యాక్సెసిబిలిటీ ఎంపికను ఎంచుకోండి.'
  },
  'ml-IN': {
    asideEyebrow: 'വ്യക്തിഗത പ്രവേശനം',
    asideTitle: '<span>SAHAYAK</span> ലേക്ക് സ്വാഗതം',
    asideDesc: 'ആദ്യം നിങ്ങളുടെ ഭാഷയും പ്രവേശനക്ഷമത പിന്തുണയും തിരഞ്ഞെടുക്കുക, തുടർന്ന് Google ഉപയോഗിച്ച് സൈൻ ഇൻ ചെയ്യുക.',
    benefit1: '6 ഇന്ത്യൻ ഭാഷകളിൽ വോയ്‌സ് ഇൻപുട്ടും വായനയും',
    benefit2: 'പൂർണ്ണ ഉത്തര വിവരങ്ങളോടെ സ്ഥിരീകരണ ഇമെയിൽ',
    benefit3: 'ലോ വിഷൻ, വോയ്‌സ്, വിഷ്വൽ ഗൈഡൻസ് മോഡുകൾ',
    kicker: 'നിർബന്ധിത സജ്ജീകരണം',
    heading: 'നിങ്ങളുടെ അക്കൗണ്ട് സജ്ജമാക്കുക',
    sub: 'തുടരാൻ ഭാഷയും പ്രവേശനക്ഷമത ഓപ്ഷനും തിരഞ്ഞെടുക്കുക. നിങ്ങളുടെ ഇമെയിൽ Google-ൽ നിന്ന് സ്വയമേവ എടുക്കും.',
    statusDefault: 'ഭാഷയും പ്രവേശനക്ഷമത ഓപ്ഷനും തിരഞ്ഞെടുത്ത് Google ഉപയോഗിച്ച് തുടരുക.',
    langLabel: 'ഇഷ്ടപ്പെട്ട ഭാഷ',
    disabilityLabel: 'വൈകല്യം / പ്രവേശനക്ഷമത പിന്തുണ',
    modeNoneTitle: 'ഒന്നുമില്ല / സാധാരണ', modeNoneDesc: 'സാധാരണ ദൃശ്യ, ശബ്ദ ലേഔട്ട്',
    modeBlindTitle: 'അന്ധത / വോയ്‌സ് ഗൈഡൻസ്', modeBlindDesc: 'ലേബലുകളും ഓപ്ഷനുകളും വായിക്കുന്നു',
    modeLowTitle: 'കുറഞ്ഞ കാഴ്ച', modeLowDesc: 'വലിയ അക്ഷരങ്ങളും വിസ്താരവും',
    modeDeafTitle: 'കേൾവിക്കുറവ് / വിഷ്വൽ ഗൈഡൻസ്', modeDeafDesc: 'വ്യക്തമായ ദൃശ്യ ഹൈലൈറ്റുകൾ',
    googleBtn: 'Google ഉപയോഗിച്ച് തുടരുക →',
    footnote: 'നിങ്ങളുടെ സ്ഥിരീകരിച്ച ഇമെയിൽ Google-ൽ നിന്ന് സ്വയമേവ എടുക്കും.',
    errLang: 'തുടരുന്നതിന് മുമ്പ് നിങ്ങളുടെ ഭാഷ തിരഞ്ഞെടുക്കുക.',
    errDisability: 'തുടരുന്നതിന് മുമ്പ് ഒരു പ്രവേശനക്ഷമത ഓപ്ഷൻ തിരഞ്ഞെടുക്കുക.'
  }
};

function currentLoginLang() {
  const val = $('loginLanguage')?.value || '';
  return LOGIN_I18N[val] ? val : 'en-IN';
}

function applyLoginTranslations(lang) {
  const dict = LOGIN_I18N[lang] || LOGIN_I18N['en-IN'];
  document.documentElement.lang = lang.split('-')[0];
  document.querySelectorAll('[data-li18n]').forEach((el) => {
    const key = el.getAttribute('data-li18n');
    if (!dict[key]) return;
    if (key === 'asideTitle') el.innerHTML = dict[key];
    else el.textContent = dict[key];
  });
}

if (window.firebase && typeof firebaseConfig !== 'undefined') {
  try {
    if (!firebase.apps || !firebase.apps.length) firebase.initializeApp(firebaseConfig);
  } catch (error) {
    console.warn('Firebase initialization:', error.message);
  }
}

function setStatus(msg, kind = '') {
  const box = $('loginStatus');
  if (!box) return;
  box.textContent = msg;
  box.className = `status-line ${kind}`.trim();
}

function getSelectedDisability() {
  return document.querySelector('input[name="disability"]:checked')?.value || '';
}

function applyAccessibilityPreview(mode) {
  const safe = mode || 'none';
  document.body.setAttribute('data-accessibility', safe);
  document.body.classList.toggle('low-vision', safe === 'lowVision');
  document.body.classList.toggle('mode-blind', safe === 'blind');
  document.body.classList.toggle('mode-deaf', safe === 'deaf');
}

function savePreferences(email, language, accessibilityMode) {
  const profile = {
    email: String(email || '').trim(),
    language,
    accessibilityMode,
    updatedAt: new Date().toISOString()
  };
  try {
    localStorage.setItem('sahayak-profile', JSON.stringify(profile));
    localStorage.setItem('sahayak-accessibility-mode', accessibilityMode);
    localStorage.setItem('sahayak-language', language);
  } catch (_) {}
  return profile;
}

// Theme toggle
(function setupTheme() {
  const toggle = $('themeToggle');
  const icon = $('themeIcon');
  const key = 'sahayak-theme';
  let saved = 'light';
  try { saved = localStorage.getItem(key) || 'light'; } catch (_) {}

  function applyTheme(theme) {
    const dark = theme === 'dark';
    document.documentElement.setAttribute('data-theme', theme);
    document.body.setAttribute('data-theme', theme);
    if (toggle) {
      toggle.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
      toggle.setAttribute('aria-pressed', String(dark));
    }
    if (icon) icon.textContent = dark ? '☀' : '☾';
    try { localStorage.setItem(key, theme); } catch (_) {}
  }
  applyTheme(saved);
  toggle?.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme') || 'light';
    applyTheme(current === 'dark' ? 'light' : 'dark');
  });
})();

// Translate login page live when language is chosen
$('loginLanguage')?.addEventListener('change', () => {
  const lang = currentLoginLang();
  applyLoginTranslations(lang);
  setStatus(LOGIN_I18N[lang].statusDefault);
});

document.querySelectorAll('input[name="disability"]').forEach((input) => {
  input.addEventListener('change', () => {
    applyAccessibilityPreview(input.value);
    const dict = LOGIN_I18N[currentLoginLang()];
    if ($('loginLanguage')?.value) {
      setStatus(dict.statusDefault);
    }
  });
});

// Single primary button: require BOTH language and disability selection, then take email from Google
$('loginSetupForm')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const language = $('loginLanguage')?.value || '';
  const disability = getSelectedDisability();
  const dict = LOGIN_I18N[LOGIN_I18N[language] ? language : 'en-IN'];

  if (!language) {
    $('loginLanguage')?.focus();
    setStatus(dict.errLang, 'error');
    return;
  }

  if (!disability) {
    const firstRadio = document.querySelector('input[name="disability"]');
    firstRadio?.focus();
    setStatus(dict.errDisability, 'error');
    return;
  }

  if (!window.firebase || !firebase.auth) {
    setStatus('Google sign-in is unavailable. Please try again later.', 'error');
    return;
  }

  const btn = $('googleLoginBtn');
  if (btn) btn.disabled = true;
  setStatus('Opening Google sign-in…', 'listening');

  try {
    const provider = new firebase.auth.GoogleAuthProvider();
    provider.addScope('email');
    const cred = await firebase.auth().signInWithPopup(provider);
    const user = cred.user;
    const email = user?.email || '';
    const profile = savePreferences(email, language, disability);

    if (user) {
      try {
        const token = await user.getIdToken();
        await fetch(`${API_URL}/api/users/sync`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            name: user.displayName || undefined,
            preferredLanguage: profile.language,
            accessibilityMode: profile.accessibilityMode
          })
        });
      } catch (syncErr) {
        console.warn('Profile sync skipped:', syncErr.message);
      }
    }

    setStatus(`Signed in as ${email || 'Google account'}! Opening SAHAYAK…`, 'success');
    window.setTimeout(() => {
      window.location.href = 'portal.html#application';
    }, 200);
  } catch (error) {
    if (error?.code === 'auth/popup-closed-by-user') {
      setStatus('Sign-in popup closed. Click Continue with Google to try again.');
    } else {
      setStatus(`Google sign-in failed: ${error.message}`, 'error');
    }
  } finally {
    if (btn) btn.disabled = false;
  }
});
