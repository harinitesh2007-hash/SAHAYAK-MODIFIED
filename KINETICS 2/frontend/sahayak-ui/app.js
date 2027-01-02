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



/* =========================================================
   SAHAYAK - Application Frontend
   Complete replacement for app.js
   ========================================================= */

const isSeparateDevServer =
  window.location.protocol === 'file:' ||
  window.location.port === '5500' ||
  window.location.port === '8080';
const API_URL =
  window.SAHAYAK_API_URL ||
  window.KINETICS_API_URL ||
  (isSeparateDevServer ? 'http://localhost:5000' : window.location.origin);
const $ = (id) => document.getElementById(id);


// ---------------------------------------------------------
// Language helpers & multilingual spoken prompts (6 languages)
// ---------------------------------------------------------
const languageNames = {
  'en-IN': 'English',
  'hi-IN': 'हिन्दी (Hindi)',
  'kn-IN': 'ಕನ್ನಡ (Kannada)',
  'ta-IN': 'தமிழ் (Tamil)',
  'te-IN': 'తెలుగు (Telugu)',
  'ml-IN': 'മലയാളം (Malayalam)'
};

const I18N = {
  'en-IN': {
    languageChanged: 'Language set to English.',
    noVoiceInstalled: 'Note: this browser has no built-in English (India) voice; using default voice.',
    stepDetailsPrompt: 'Please enter your details. You can use the microphone buttons to speak.',
    appRecorded: 'Your application has been recorded.',
    confirmApplicantName: 'Confirm applicant name',
    confirmGuardianName: "Confirm father / guardian's name",
    otherSpellings: 'Suggested spelling options (choose the right spelling)',
    noAlternate: 'No alternate spelling was detected. Confirm the name or try speaking again.',
    confirmBtn: 'Confirm',
    hearBtn: 'Hear',
    hearAllBtn: 'Hear all',
    retryBtn: 'Try again',
    optionLabel: (n, name) => `Option ${n}: ${name}.`,
    nameConfirmed: (name) => `Name confirmed: ${name}`,
    nameSelected: (name) => `Name selected: ${name}`,
    noSpeechCaptured: 'Didn’t catch anything — tap the mic to try again or type your answer.',
    listeningFor: (label) => `Listening for ${label}… Speak now.`,
    modes: {
      none: 'Standard mode enabled.',
      lowVision: 'Low vision mode enabled.',
      blind: 'Voice guidance mode enabled.',
      deaf: 'Visual guidance mode enabled.'
    }
  },
  'hi-IN': {
    languageChanged: 'भाषा हिन्दी पर सेट की गई है।',
    noVoiceInstalled: 'ध्यान दें: आपके ब्राउज़र में हिन्दी आवाज़ उपलब्ध नहीं है।',
    stepDetailsPrompt: 'कृपया अपना विवरण दर्ज करें। बोलने के लिए माइक्रोफोन बटन दबाएं।',
    appRecorded: 'आपका आवेदन सफलतापूर्वक दर्ज कर लिया गया है।',
    confirmApplicantName: 'आवेदक का नाम चुनें',
    confirmGuardianName: 'पिता / अभिभावक का नाम चुनें',
    otherSpellings: 'सुझाए गए सही वर्तनी विकल्प',
    noAlternate: 'कोई अन्य वर्तनी नहीं मिली। नाम की पुष्टि करें या फिर से बोलें।',
    confirmBtn: 'पुष्टि करें',
    hearBtn: 'सुनें',
    hearAllBtn: 'सभी सुनें',
    retryBtn: 'फिर से बोलें',
    optionLabel: (n, name) => `विकल्प ${n}: ${name}`,
    nameConfirmed: (name) => `नाम की पुष्टि हुई: ${name}`,
    nameSelected: (name) => `चयनित नाम: ${name}`,
    noSpeechCaptured: 'कुछ सुनाई नहीं दिया — फिर से माइक दबाएं या टाइप करें।',
    listeningFor: (label) => `${label} के लिए सुन रहे हैं… अब बोलें।`,
    modes: {
      none: 'सामान्य मोड चालू है।',
      lowVision: 'लो विज़न मोड चालू है।',
      blind: 'वॉयस गाइडेंस मोड चालू है।',
      deaf: 'विज़ुअल गाइडेंस मोड चालू है।'
    }
  },
  'kn-IN': {
    languageChanged: 'ಭಾಷೆಯನ್ನು ಕನ್ನಡಕ್ಕೆ ಬದಲಾಯಿಸಲಾಗಿದೆ.',
    noVoiceInstalled: 'ಗಮನಿಸಿ: ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಕನ್ನಡ ಧ್ವನಿ ಲಭ್ಯವಿಲ್ಲ.',
    stepDetailsPrompt: 'ದಯವಿಟ್ಟು ನಿಮ್ಮ ವಿವರಗಳನ್ನು ನಮೂದಿಸಿ. ಮಾತನಾಡಲು ಮೈಕ್ರೊಫೋನ್ ಬಟನ್ ಒತ್ತಿ.',
    appRecorded: 'ನಿಮ್ಮ ಅರ್ಜಿಯನ್ನು ಯಶಸ್ವಿಯಾಗಿ ದಾಖಲಿಸಲಾಗಿದೆ.',
    confirmApplicantName: 'ಅರ್ಜಿದಾರರ ಹೆಸರನ್ನು ದೃಢೀಕರಿಸಿ',
    confirmGuardianName: 'ತಂದೆ / ಪೋಷಕರ ಹೆಸರನ್ನು ದೃಢೀಕರಿಸಿ',
    otherSpellings: 'ಸೂಚಿಸಲಾದ ಇತರ ಕಾಗುಣಿತ ಆಯ್ಕೆಗಳು',
    noAlternate: 'ಬೇರೆ ಕಾಗುಣಿತ ಸಿಗಲಿಲ್ಲ. ಹೆಸರನ್ನು ದೃಢೀಕರಿಸಿ ಅಥವಾ ಮತ್ತೆ ಮಾತನಾಡಿ.',
    confirmBtn: 'ದೃಢೀಕರಿಸಿ',
    hearBtn: 'ಕೇಳಿ',
    hearAllBtn: 'ಎಲ್ಲಾ ಕೇಳಿ',
    retryBtn: 'ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ',
    optionLabel: (n, name) => `ಆಯ್ಕೆ ${n}: ${name}`,
    nameConfirmed: (name) => `ಹೆಸರು ದೃಢೀಕರಿಸಲಾಗಿದೆ: ${name}`,
    nameSelected: (name) => `ಆಯ್ಕೆ ಮಾಡಿದ ಹೆಸರು: ${name}`,
    noSpeechCaptured: 'ಏನೂ ಕೇಳಿಸಲಿಲ್ಲ — ಮತ್ತೆ ಮೈಕ್ ಒತ್ತಿ ಅಥವಾ ಟೈಪ್ ಮಾಡಿ.',
    listeningFor: (label) => `${label} ಕೇಳುತ್ತಿದ್ದೇನೆ… ಈಗ ಮಾತನಾಡಿ.`,
    modes: {
      none: 'ಸಾಮಾನ್ಯ ಮೋಡ್ ಸಕ್ರಿಯವಾಗಿದೆ.',
      lowVision: 'ಲೋ ವಿಷನ್ ಮೋಡ್ ಸಕ್ರಿಯವಾಗಿದೆ.',
      blind: 'ಧ್ವನಿ ಮಾರ್ಗದರ್ಶನ ಮೋಡ್ ಸಕ್ರಿಯವಾಗಿದೆ.',
      deaf: 'ದೃಶ್ಯ ಮಾರ್ಗದರ್ಶನ ಮೋಡ್ ಸಕ್ರಿಯವಾಗಿದೆ.'
    }
  },
  'ta-IN': {
    languageChanged: 'மொழி தமிழுக்கு மாற்றப்பட்டது.',
    noVoiceInstalled: 'குறிப்பு: இந்த உலாவியில் தமிழ் குரல் இல்லை.',
    stepDetailsPrompt: 'உங்கள் விவரங்களை உள்ளிடவும். பேச மைக்ரோஃபோன் பொத்தானை அழுத்தவும்.',
    appRecorded: 'உங்கள் விண்ணப்பம் வெற்றிகரமாக பதிவு செய்யப்பட்டது.',
    confirmApplicantName: 'விண்ணப்பதாரர் பெயரை உறுதிப்படுத்தவும்',
    confirmGuardianName: 'தந்தை / பாதுகாவலர் பெயரை உறுதிப்படுத்தவும்',
    otherSpellings: 'பரிந்துரைக்கப்படும் எழுத்துக்கூட்டல் விருப்பங்கள்',
    noAlternate: 'மாற்று எழுத்துக்கூட்டல் எதுவும் கிடைக்கவில்லை. உறுதிப்படுத்தவும் அல்லது மீண்டும் பேசவும்.',
    confirmBtn: 'உறுதிப்படுத்து',
    hearBtn: 'கேள்',
    hearAllBtn: 'அனைத்தையும் கேள்',
    retryBtn: 'மீண்டும் முயற்சிக்கவும்',
    optionLabel: (n, name) => `விருப்பம் ${n}: ${name}`,
    nameConfirmed: (name) => `பெயர் உறுதிப்படுத்தப்பட்டது: ${name}`,
    nameSelected: (name) => `தேர்ந்தெடுக்கப்பட்ட பெயர்: ${name}`,
    noSpeechCaptured: 'எதுவும் கேட்கவில்லை — மீண்டும் மைக்கை அழுத்தவும் அல்லது தட்டச்சு செய்யவும்.',
    listeningFor: (label) => `${label} கேட்கிறேன்… இப்போது பேசுங்கள்.`,
    modes: {
      none: 'சாதாரண முறை இயக்கப்பட்டது.',
      lowVision: 'குறைந்த பார்வை முறை இயக்கப்பட்டது.',
      blind: 'குரல் வழிகாட்டுதல் முறை இயக்கப்பட்டது.',
      deaf: 'காட்சி வழிகாட்டுதல் முறை இயக்கப்பட்டது.'
    }
  },
  'te-IN': {
    languageChanged: 'భాష తెలుగుకు మార్చబడింది.',
    noVoiceInstalled: 'గమనిక: ఈ బ్రౌజర్‌లో తెలుగు వాయిస్ అందుబాటులో లేదు.',
    stepDetailsPrompt: 'దయచేసి మీ వివరాలను నమోదు చేయండి. మాట్లాడటానికి మైక్రోఫోన్ బటన్‌ను నొక్కండి.',
    appRecorded: 'మీ దరఖాస్తు విజయవంతంగా నమోదు చేయబడింది.',
    confirmApplicantName: 'దరఖాస్తుదారు పేరును నిర్ధారించండి',
    confirmGuardianName: 'తండ్రి / సంరక్షకుల పేరును నిర్ధారించండి',
    otherSpellings: 'సూచించిన స్పెల్లింగ్ ఎంపికలు',
    noAlternate: 'మరో స్పెల్లింగ్ దొరకలేదు. పేరును నిర్ధారించండి లేదా మళ్లీ మాట్లాడండి.',
    confirmBtn: 'నిర్ధారించు',
    hearBtn: 'వినండి',
    hearAllBtn: 'అన్నీ వినండి',
    retryBtn: 'మళ్లీ ప్రయత్నించండి',
    optionLabel: (n, name) => `ఎంపిక ${n}: ${name}`,
    nameConfirmed: (name) => `పేరు నిర్ధారించబడింది: ${name}`,
    nameSelected: (name) => `ఎంచుకున్న పేరు: ${name}`,
    noSpeechCaptured: 'ఏమీ వినిపించలేదు — మళ్లీ మైక్ నొక్కండి లేదా టైప్ చేయండి.',
    listeningFor: (label) => `${label} కోసం వింటున్నాను… ఇప్పుడు మాట్లాడండి.`,
    modes: {
      none: 'సాధారణ మోడ్ ఆన్ చేయబడింది.',
      lowVision: 'తక్కువ దృష్టి మోడ్ ఆన్ చేయబడింది.',
      blind: 'వాయిస్ గైడెన్స్ మోడ్ ఆన్ చేయబడింది.',
      deaf: 'విజువల్ గైడెన్స్ మోడ్ ఆన్ చేయబడింది.'
    }
  },
  'ml-IN': {
    languageChanged: 'ഭാഷ മലയാളത്തിലേക്ക് മാറ്റി.',
    noVoiceInstalled: 'ശ്രദ്ധിക്കുക: ഈ ബ്രൗസറിൽ മലയാളം ശബ്ദം ലഭ്യമല്ല.',
    stepDetailsPrompt: 'ദയവായി നിങ്ങളുടെ വിവരങ്ങൾ നൽകുക. സംസാരിക്കാൻ മൈക്രോഫോൺ ബട്ടൺ അമർത്തുക.',
    appRecorded: 'നിങ്ങളുടെ അപേക്ഷ വിജയകരമായി രേഖപ്പെടുത്തി.',
    confirmApplicantName: 'അപേക്ഷകന്റെ പേര് സ്ഥിരീകരിക്കുക',
    confirmGuardianName: 'പിതാവിന്റെ / രക്ഷിതാവിന്റെ പേര് സ്ഥിരീകരിക്കുക',
    otherSpellings: 'നിർദ്ദേശിച്ച അക്ഷരവിന്യാസ ഓപ്ഷനുകൾ',
    noAlternate: 'മറ്റു അക്ഷരവിന്യാസങ്ങൾ കണ്ടെത്തിയില്ല. പേര് സ്ഥിരീകരിക്കുക അല്ലെങ്കിൽ വീണ്ടും പറയുക.',
    confirmBtn: 'സ്ഥിരീകരിക്കുക',
    hearBtn: 'കേൾക്കുക',
    hearAllBtn: 'എല്ലാം കേൾക്കുക',
    retryBtn: 'വീണ്ടും ശ്രമിക്കുക',
    optionLabel: (n, name) => `ഓപ്ഷൻ ${n}: ${name}`,
    nameConfirmed: (name) => `പേര് സ്ഥിരീകരിച്ചു: ${name}`,
    nameSelected: (name) => `തിരഞ്ഞെടുത്ത പേര്: ${name}`,
    noSpeechCaptured: 'ഒന്നും കേട്ടില്ല — വീണ്ടും മൈക്ക് അമർത്തുക അല്ലെങ്കിൽ ടൈപ്പ് ചെയ്യുക.',
    listeningFor: (label) => `${label} കേൾക്കുന്നു… ഇപ്പോൾ സംസാരിക്കുക.`,
    modes: {
      none: 'സാധാരണ മോഡ് ഓണാക്കി.',
      lowVision: 'ലോ വിഷൻ മോഡ് ഓണാക്കി.',
      blind: 'വോയ്സ് ഗൈഡൻസ് മോഡ് ഓണാക്കി.',
      deaf: 'വിഷ്വൽ ഗൈഡൻസ് മോഡ് ഓണാക്കി.'
    }
  }
};

function getLocale() {
  try {
    const raw = localStorage.getItem('sahayak-profile');
    if (raw) {
      const profile = JSON.parse(raw);
      if (profile?.language && I18N[profile.language]) return profile.language;
    }
  } catch (_) {}
  try {
    const stored = localStorage.getItem('sahayak-language');
    if (stored && I18N[stored]) return stored;
  } catch (_) {}
  const el = $('language');
  if (el?.value && I18N[el.value]) return el.value;
  return 'en-IN';
}

function getAccessibilityMode() {
  const validModes = new Set(['none', 'lowVision', 'blind', 'deaf']);
  try {
    const raw = localStorage.getItem('sahayak-profile');
    if (raw) {
      const profile = JSON.parse(raw);
      if (profile?.accessibilityMode && validModes.has(profile.accessibilityMode)) {
        return profile.accessibilityMode;
      }
    }
  } catch (_) {}
  try {
    const stored = localStorage.getItem('sahayak-accessibility-mode');
    if (stored && validModes.has(stored)) return stored;
  } catch (_) {}
  return 'none';
}

function t(key) {
  const locale = getLocale();
  return I18N[locale]?.[key] ?? I18N['en-IN'][key];
}

// Complete UI translations for portal.html across all 6 languages
const UI_I18N = {
  'en-IN': {
    skipLink: 'Skip to application',
    brandSubtitle: 'ACCESS WITHOUT BARRIERS',
    signOut: 'Sign out',
    heroEyebrow: 'SIMPLE. INCLUSIVE. ACCESSIBLE.',
    heroTitleAccent: 'Access without barriers.',
    heroDesc: 'Apply for certificates with guided questions, voice input and support in your language.',
    heroCta: 'Start an application',
    secureNote: '◈ Your application is private to your account',
    trustVoiceTitle: 'Voice assisted',
    trustVoiceDesc: 'Speak instead of typing',
    trustLangTitle: 'Multilingual',
    trustLangDesc: 'In your chosen language',
    trustAccessTitle: 'Accessible',
    trustAccessDesc: 'Clear, adaptable interface',
    workspaceEyebrow: 'APPLICATION WORKSPACE',
    workspaceHeading: "Let's get started",
    workspaceDesc: 'Complete your application and receive an email confirmation with your transcript.',
    sideStep1Title: 'Choose service',
    sideStep1Desc: 'Select your certificate',
    sideStep2Title: 'Your details',
    sideStep2Desc: 'Guided form',
    sideStep3Title: 'Review & submit',
    sideStep3Desc: 'Check your answers',
    helpTitle: 'Need a little help?',
    helpDesc: 'Use the microphone to speak, or tap Hear to listen to options in your language.',
    statusDefault: 'Sign in with Google to save and submit your application. You can explore the form first.',
    statusSignedIn: (email) => `Signed in as ${email}.`,
    statusReadyNew: 'Ready for a new application.',
    statusCompleteAll: 'Please complete all fields before continuing.',
    statusInvalidPhone: 'Enter a valid 10-digit Indian mobile number.',
    statusSubmitting: 'Submitting…',
    statusRecorded: 'Application recorded successfully.',
    statusSignInRequired: 'Please sign in with Google on the login page before submitting.',
    statusEmailSent: (email) => `A confirmation email has been sent to ${email}.`,
    statusEmailPending: (email, reason) => `Your application has been saved under ${email}. Email acknowledgement is not active yet: ${reason}`,
    statusRefNumber: (ref) => `Reference number: ${ref}`,
    statusRecognised: (val) => `Recognised: “${val}”. Check your answer before continuing.`,
    statusOpeningMic: (label) => `Opening microphone for ${label}…`,
    statusHearing: (txt) => `Hearing: “${txt}”`,
    statusSwitchingCloud: 'Switching to cloud voice recognition…',
    statusTranscribing: 'Transcribing your voice…',
    step1Kicker: 'STEP 1 OF 3',
    step1Heading: 'Which certificate do you need?',
    step1Desc: 'Choose the service you want to apply for.',
    step1Footer: 'You can review everything before submitting.',
    btnContinue: 'Continue',
    certIncomeTitle: 'Income certificate',
    certIncomeDesc: 'Family or individual income proof',
    certCasteTitle: 'Caste certificate',
    certCasteDesc: 'Community category details',
    certBirthTitle: 'Birth certificate',
    certBirthDesc: 'Birth and place information',
    certDomicileTitle: 'Domicile certificate',
    certDomicileDesc: 'State residence information',
    certLifeTitle: 'Life certificate',
    certLifeDesc: 'Pensioner verification details',
    certResidenceTitle: 'Residence certificate',
    certResidenceDesc: 'Current local address proof',
    certCharacterTitle: 'Character certificate',
    certCharacterDesc: 'Conduct & verification proof',
    certSeniorTitle: 'Senior citizen card',
    certSeniorDesc: 'Age 60+ benefits & ID proof',
    certDisabilityTitle: 'Disability certificate',
    certDisabilityDesc: 'UDID & disability support proof',
    certRationTitle: 'Ration card update',
    certRationDesc: 'Household & member details',
    step2Kicker: 'STEP 2 OF 3',
    step2Heading: 'Tell us about yourself',
    step2Desc: 'Fill in your details. You can type or use voice input.',
    fullNameLabel: 'Full name',
    fullNamePlaceholder: 'Enter your full name',
    speakFullName: 'Speak your full name',
    nameHint: "We'll read back possible name matches so you can choose the correct spelling.",
    fatherNameLabel: "Father's / guardian's name",
    fatherNamePlaceholder: 'Enter name',
    speakFatherName: 'Speak guardian name',
    phoneLabel: 'Mobile number',
    phonePlaceholder: '10-digit mobile number',
    speakPhone: 'Speak mobile number',
    speakSpecific: 'Speak certificate detail',
    btnBack: '← Back',
    btnReview: 'Review application →',
    step3Kicker: 'STEP 3 OF 3',
    step3Heading: 'Review your details',
    step3Desc: 'Make sure everything is correct before submitting.',
    reviewCert: 'Certificate',
    reviewNotice: 'This portal creates a demo acknowledgement. It does not issue an official government certificate or submit to a government department.',
    btnEditDetails: '← Edit details',
    btnSubmit: 'Submit application',
    successHeading: 'Application recorded',
    btnNewApp: 'Start another application',
    privacyNote: 'SAHAYAK demo • Do not enter Aadhaar numbers, bank details or other highly sensitive information.',
    footerTagline: 'Designed for a more inclusive digital experience.',
    themeToDark: 'Switch to dark mode',
    themeToLight: 'Switch to light mode',
    btnAnnounceCerts: 'Announce all options',
    btnVoiceCert: 'Choose by voice',
    voiceCertLabel: 'certificate choice',
    certVoiceHint: 'Say a number (1–10) or certificate name. You can also say "repeat" or "continue".',
    btnStopAudio: 'Stop',
    btnRepeatOptions: 'Repeat options',
    repeatOptionsPrompt: 'Finished announcing all 10 certificate options.',
    statusAnnouncingCerts: 'Announcing all certificate options…',
    statusAnnounceDone: 'Finished announcing all options. Press Choose by voice to speak your choice, or Repeat options.',
    statusAnnounceStopped: 'Announcement stopped. Press Choose by voice or Repeat options.',
    statusAutoplayBlocked: 'Tap "Announce all options" to hear all certificate choices in your language.',
    certAnnounceOption: (n, title, desc) => `Option ${n}: ${title}. ${desc}.`,
    certAnnounceOutro: 'All options have been announced. Press Choose by voice to say your option, press Repeat options to hear them again, or select a certificate and press Continue.',
    statusCertVoiceSelected: (n, title) => `Selected Option ${n}: ${title}. Press Continue or say "continue".`,
    statusCertVoiceNoMatch: (txt) => `Could not match “${txt}” to a certificate. Say a number from 1 to 10 or the certificate name.`,
    statusCertVoiceContinuing: 'Moving to your details.',
    step2FirstFieldPrompt: (firstLabel) => `Please enter your details. First: ${firstLabel}. Tap the microphone or type your answer.`,
    nameCapturedPrompt: (label, name) => `${label}: ${name}. Please confirm or choose the correct spelling.`,
    fieldSavedNextField: (label, val, nextLabel) => `${label}: ${val}. Next: ${nextLabel}. Tap the microphone or type your answer.`,
    fieldSavedAllDone: (label, val) => `${label}: ${val}. All details are filled. Press Review application to check your answers.`,
    step3ReviewOutro: 'Press Submit application to submit.',
    btnDownloadTranscript: 'Download transcript',
    certSpecific: {
      'Income Certificate': ['Annual family income (₹)', 'Enter annual income in rupees'],
      'Caste Certificate': ['Caste category', 'e.g. SC, ST, OBC or General'],
      'Birth Certificate': ['Place of birth', 'Enter town, city or hospital'],
      'Domicile Certificate': ['Years of residence in the state', 'e.g. 12'],
      'Life Certificate': ['Pension PPO number', 'Enter PPO number'],
      'Residence Certificate': ['Current residential address', 'House number, street, city & PIN'],
      'Character Certificate': ['Purpose of certificate', 'e.g. Job, passport or higher education'],
      'Senior Citizen Card': ['Date of birth (DD/MM/YYYY)', 'e.g. 14/08/1960'],
      'Disability Certificate': ['Disability type / percentage', 'e.g. Visual impairment, 40%'],
      'Ration Card Update': ['Ration card number / family members', 'e.g. KA-123456, 4 members']
    }
  },
  'hi-IN': {
    skipLink: 'आवेदन पर जाएं',
    brandSubtitle: 'बिना बाधाओं के पहुंच',
    signOut: 'साइन आउट',
    heroEyebrow: 'सरल। समावेशी। सुलभ।',
    heroTitleAccent: 'बिना बाधाओं के पहुंच।',
    heroDesc: 'अपनी भाषा में निर्देशित प्रश्नों और वॉइस इनपुट के साथ प्रमाणपत्रों के लिए आवेदन करें।',
    heroCta: 'आवेदन शुरू करें',
    secureNote: '◈ आपका आवेदन आपके खाते तक निजी है',
    trustVoiceTitle: 'वॉइस सहायता',
    trustVoiceDesc: 'टाइप करने के बजाय बोलें',
    trustLangTitle: 'बहुभाषी',
    trustLangDesc: 'आपकी चुनी हुई भाषा में',
    trustAccessTitle: 'सुलभ',
    trustAccessDesc: 'स्पष्ट और अनुकूल इंटरफ़ेस',
    workspaceEyebrow: 'आवेदन कार्यक्षेत्र',
    workspaceHeading: 'चलिए शुरू करते हैं',
    workspaceDesc: 'अपना आवेदन पूरा करें और उत्तर विवरण के साथ पुष्टि ईमेल प्राप्त करें।',
    sideStep1Title: 'सेवा चुनें',
    sideStep1Desc: 'अपना प्रमाणपत्र चुनें',
    sideStep2Title: 'आपका विवरण',
    sideStep2Desc: 'निर्देशित फ़ॉर्म',
    sideStep3Title: 'समीक्षा और सबमिट',
    sideStep3Desc: 'अपने उत्तर जांचें',
    helpTitle: 'थोड़ी मदद चाहिए?',
    helpDesc: 'बोलने के लिए माइक्रोफ़ोन का उपयोग करें, या अपनी भाषा में विकल्प सुनने के लिए सुनें दबाएं।',
    statusDefault: 'अपना आवेदन सहेजने और सबमिट करने के लिए Google से साइन इन करें। आप पहले फ़ॉर्म देख सकते हैं।',
    statusSignedIn: (email) => `${email} के रूप में साइन इन हैं।`,
    statusReadyNew: 'नए आवेदन के लिए तैयार।',
    statusCompleteAll: 'आगे बढ़ने से पहले कृपया सभी फ़ील्ड भरें।',
    statusInvalidPhone: 'मान्य 10-अंकों का भारतीय मोबाइल नंबर दर्ज करें।',
    statusSubmitting: 'सबमिट किया जा रहा है…',
    statusRecorded: 'आवेदन सफलतापूर्वक दर्ज किया गया।',
    statusSignInRequired: 'सबमिट करने से पहले कृपया लॉगिन पेज पर Google से साइन इन करें।',
    statusEmailSent: (email) => `${email} पर पुष्टि ईमेल भेजा गया है।`,
    statusEmailPending: (email, reason) => `आपका आवेदन ${email} के तहत सहेजा गया है। ईमेल सुविधा सक्रिय नहीं है: ${reason}`,
    statusRefNumber: (ref) => `संदर्भ संख्या: ${ref}`,
    statusRecognised: (val) => `पहचाना गया: “${val}”। आगे बढ़ने से पहले जांचें।`,
    statusOpeningMic: (label) => `${label} के लिए माइक्रोफ़ोन खुल रहा है…`,
    statusHearing: (txt) => `सुन रहे हैं: “${txt}”`,
    statusSwitchingCloud: 'क्लाउड वॉइस पहचान पर स्विच हो रहा है…',
    statusTranscribing: 'आपकी आवाज़ लिखी जा रही है…',
    step1Kicker: 'चरण 1 / 3',
    step1Heading: 'आपको कौन सा प्रमाणपत्र चाहिए?',
    step1Desc: 'वह सेवा चुनें जिसके लिए आप आवेदन करना चाहते हैं।',
    step1Footer: 'सबमिट करने से पहले आप सब कुछ जांच सकते हैं।',
    btnContinue: 'आगे बढ़ें',
    certIncomeTitle: 'आय प्रमाणपत्र',
    certIncomeDesc: 'पारिवारिक या व्यक्तिगत आय प्रमाण',
    certCasteTitle: 'जाति प्रमाणपत्र',
    certCasteDesc: 'समुदाय श्रेणी विवरण',
    certBirthTitle: 'जन्म प्रमाणपत्र',
    certBirthDesc: 'जन्म तिथि और स्थान जानकारी',
    certDomicileTitle: 'मूल निवास प्रमाणपत्र',
    certDomicileDesc: 'राज्य निवास विवरण',
    certLifeTitle: 'जीवन प्रमाणपत्र',
    certLifeDesc: 'पेंशनभोगी सत्यापन विवरण',
    certResidenceTitle: 'निवास प्रमाणपत्र',
    certResidenceDesc: 'वर्तमान स्थानीय पता प्रमाण',
    certCharacterTitle: 'चरित्र प्रमाणपत्र',
    certCharacterDesc: 'आचरण और सत्यापन प्रमाण',
    certSeniorTitle: 'वरिष्ठ नागरिक कार्ड',
    certSeniorDesc: '60+ आयु लाभ और पहचान प्रमाण',
    certDisabilityTitle: 'दिव्यांगता प्रमाणपत्र',
    certDisabilityDesc: 'UDID और दिव्यांगता सहायता प्रमाण',
    certRationTitle: 'राशन कार्ड अपडेट',
    certRationDesc: 'परिवार और सदस्य विवरण',
    step2Kicker: 'चरण 2 / 3',
    step2Heading: 'अपने बारे में बताएं',
    step2Desc: 'अपना विवरण भरें। आप टाइप या वॉइस इनपुट का उपयोग कर सकते हैं।',
    fullNameLabel: 'पूरा नाम',
    fullNamePlaceholder: 'अपना पूरा नाम दर्ज करें',
    speakFullName: 'अपना पूरा नाम बोलें',
    nameHint: 'हम संभावित नाम मिलान पढ़कर सुनाएंगे ताकि आप सही वर्तनी चुन सकें।',
    fatherNameLabel: 'पिता / अभिभावक का नाम',
    fatherNamePlaceholder: 'नाम दर्ज करें',
    speakFatherName: 'अभिभावक का नाम बोलें',
    phoneLabel: 'मोबाइल नंबर',
    phonePlaceholder: '10 अंकों का मोबाइल नंबर',
    speakPhone: 'मोबाइल नंबर बोलें',
    speakSpecific: 'प्रमाणपत्र विवरण बोलें',
    btnBack: '← वापस',
    btnReview: 'आवेदन की समीक्षा करें →',
    step3Kicker: 'चरण 3 / 3',
    step3Heading: 'अपने विवरण की समीक्षा करें',
    step3Desc: 'सबमिट करने से पहले सुनिश्चित करें कि सब कुछ सही है।',
    reviewCert: 'प्रमाणपत्र',
    reviewNotice: 'यह पोर्टल केवल डेमो पावती बनाता है। यह आधिकारिक सरकारी प्रमाणपत्र जारी नहीं करता है।',
    btnEditDetails: '← विवरण संपादित करें',
    btnSubmit: 'आवेदन सबमिट करें',
    successHeading: 'आवेदन दर्ज हुआ',
    btnNewApp: 'नया आवेदन शुरू करें',
    privacyNote: 'SAHAYAK डेमो • आधार नंबर, बैंक विवरण या संवेदनशील जानकारी दर्ज न करें।',
    footerTagline: 'अधिक समावेशी डिजिटल अनुभव के लिए डिज़ाइन किया गया।',
    themeToDark: 'डार्क मोड पर जाएं',
    themeToLight: 'लाइट मोड पर जाएं',
    btnAnnounceCerts: 'सभी विकल्प सुनें',
    btnVoiceCert: 'बोलकर चुनें',
    voiceCertLabel: 'प्रमाणपत्र विकल्प',
    certVoiceHint: '1 से 10 नंबर या प्रमाणपत्र का नाम बोलें। आप "दोहराएं" या "आगे बढ़ें" भी कह सकते हैं।',
    btnStopAudio: 'रोकें',
    btnRepeatOptions: 'विकल्प दोहराएं',
    repeatOptionsPrompt: 'सभी 10 प्रमाणपत्र विकल्प सुना दिए गए हैं।',
    statusAnnouncingCerts: 'सभी प्रमाणपत्र विकल्प सुनाए जा रहे हैं…',
    statusAnnounceDone: 'सभी विकल्प सुना दिए गए। बोलकर चुनें या विकल्प दोहराएं दबाएं।',
    statusAnnounceStopped: 'घोषणा रोकी गई। बोलकर चुनें या विकल्प दोहराएं दबाएं।',
    statusAutoplayBlocked: 'अपनी भाषा में सभी विकल्प सुनने के लिए "सभी विकल्प सुनें" दबाएं।',
    certAnnounceOption: (n, title, desc) => `विकल्प ${n}: ${title}। ${desc}।`,
    certAnnounceOutro: 'सभी विकल्प सुना दिए गए हैं। बोलकर चुनने के लिए बोलकर चुनें दबाएं, दोबारा सुनने के लिए विकल्प दोहराएं दबाएं, या प्रमाणपत्र चुनकर आगे बढ़ें।',
    statusCertVoiceSelected: (n, title) => `चयनित विकल्प ${n}: ${title}। आगे बढ़ने के लिए "आगे बढ़ें" बोलें या बटन दबाएं।`,
    statusCertVoiceNoMatch: (txt) => `“${txt}” किसी प्रमाणपत्र से मेल नहीं खाया। 1 से 10 नंबर या प्रमाणपत्र का नाम बोलें।`,
    statusCertVoiceContinuing: 'आपके विवरण चरण पर जा रहे हैं।',
    step2FirstFieldPrompt: (firstLabel) => `कृपया अपना विवरण दर्ज करें। पहला: ${firstLabel}। माइक्रोफ़ोन दबाएं या टाइप करें।`,
    nameCapturedPrompt: (label, name) => `${label}: ${name}। कृपया पुष्टि करें या सही वर्तनी चुनें।`,
    fieldSavedNextField: (label, val, nextLabel) => `${label}: ${val}। अगला: ${nextLabel}। माइक्रोफ़ोन दबाएं या टाइप करें।`,
    fieldSavedAllDone: (label, val) => `${label}: ${val}। सभी विवरण भर गए हैं। उत्तर जांचने के लिए आवेदन की समीक्षा करें दबाएं।`,
    step3ReviewOutro: 'सबमिट करने के लिए आवेदन सबमिट करें दबाएं।',
    btnDownloadTranscript: 'ट्रांसक्रिप्ट डाउनलोड करें',
    certSpecific: {
      'Income Certificate': ['वार्षिक पारिवारिक आय (₹)', 'रुपयों में वार्षिक आय दर्ज करें'],
      'Caste Certificate': ['जाति श्रेणी', 'उदा. SC, ST, OBC या General'],
      'Birth Certificate': ['जन्म स्थान', 'शहर, कस्बा या अस्पताल दर्ज करें'],
      'Domicile Certificate': ['राज्य में निवास के वर्ष', 'उदा. 12'],
      'Life Certificate': ['पेंशन PPO नंबर', 'PPO नंबर दर्ज करें'],
      'Residence Certificate': ['वर्तमान आवासीय पता', 'मकान संख्या, गली, शहर और पिन'],
      'Character Certificate': ['प्रमाणपत्र का उद्देश्य', 'उदा. नौकरी, पासपोर्ट या उच्च शिक्षा'],
      'Senior Citizen Card': ['जन्म तिथि (DD/MM/YYYY)', 'उदा. 14/08/1960'],
      'Disability Certificate': ['दिव्यांगता प्रकार / प्रतिशत', 'उदा. दृष्टि बाधित, 40%'],
      'Ration Card Update': ['राशन कार्ड नंबर / परिवार के सदस्य', 'उदा. KA-123456, 4 सदस्य']
    }
  },
  'kn-IN': {
    skipLink: 'ಅರ್ಜಿಗೆ ತೆರಳಿ',
    brandSubtitle: 'ಅಡೆತಡೆಗಳಿಲ್ಲದ ಪ್ರವೇಶ',
    signOut: 'ಸೈನ್ ಔಟ್',
    heroEyebrow: 'ಸರಳ. ಒಳಗೊಳ್ಳುವ. ಸುಲಭ.',
    heroTitleAccent: 'ಅಡೆತಡೆಗಳಿಲ್ಲದ ಪ್ರವೇಶ.',
    heroDesc: 'ನಿಮ್ಮ ಭಾಷೆಯಲ್ಲಿ ಮಾರ್ಗದರ್ಶಿತ ಪ್ರಶ್ನೆಗಳು ಮತ್ತು ಧ್ವನಿ ಇನ್‌ಪುಟ್‌ನೊಂದಿಗೆ ಪ್ರಮಾಣಪತ್ರಗಳಿಗೆ ಅರ್ಜಿ ಸಲ್ಲಿಸಿ.',
    heroCta: 'ಅರ್ಜಿ ಪ್ರಾರಂಭಿಸಿ',
    secureNote: '◈ ನಿಮ್ಮ ಅರ್ಜಿ ನಿಮ್ಮ ಖಾತೆಗೆ ಖಾಸಗಿಯಾಗಿದೆ',
    trustVoiceTitle: 'ಧ್ವನಿ ಸಹಾಯ',
    trustVoiceDesc: 'ಟೈಪ್ ಮಾಡುವ ಬದಲು ಮಾತನಾಡಿ',
    trustLangTitle: 'ಬಹುಭಾಷಾ',
    trustLangDesc: 'ನಿಮ್ಮ ಆಯ್ದ ಭಾಷೆಯಲ್ಲಿ',
    trustAccessTitle: 'ಪ್ರವೇಶಿಸಬಹುದಾದ',
    trustAccessDesc: 'ಸ್ಪಷ್ಟ, ಹೊಂದಿಕೊಳ್ಳುವ ಇಂಟರ್‌ಫೇಸ್',
    workspaceEyebrow: 'ಅರ್ಜಿ ಕಾರ್ಯಕ್ಷೇತ್ರ',
    workspaceHeading: 'ಪ್ರಾರಂಭಿಸೋಣ',
    workspaceDesc: 'ನಿಮ್ಮ ಅರ್ಜಿಯನ್ನು ಪೂರ್ಣಗೊಳಿಸಿ ಮತ್ತು ಉತ್ತರಗಳ ವಿವರದೊಂದಿಗೆ ಇಮೇಲ್ ದೃಢೀಕರಣ ಪಡೆಯಿರಿ.',
    sideStep1Title: 'ಸೇವೆ ಆಯ್ಕೆಮಾಡಿ',
    sideStep1Desc: 'ನಿಮ್ಮ ಪ್ರಮಾಣಪತ್ರ ಆರಿಸಿ',
    sideStep2Title: 'ನಿಮ್ಮ ವಿವರಗಳು',
    sideStep2Desc: 'ಮಾರ್ಗದರ್ಶಿತ ಫಾರ್ಮ್',
    sideStep3Title: 'ಪರಿಶೀಲಿಸಿ & ಸಲ್ಲಿಸಿ',
    sideStep3Desc: 'ನಿಮ್ಮ ಉತ್ತರಗಳನ್ನು ಪರೀಕ್ಷಿಸಿ',
    helpTitle: 'ಸ್ವಲ್ಪ ಸಹಾಯ ಬೇಕೇ?',
    helpDesc: 'ಮಾತನಾಡಲು ಮೈಕ್ರೊಫೋನ್ ಬಳಸಿ, ಅಥವಾ ಆಯ್ಕೆಗಳನ್ನು ಕೇಳಲು ಕೇಳಿ ಒತ್ತಿ.',
    statusDefault: 'ನಿಮ್ಮ ಅರ್ಜಿಯನ್ನು ಉಳಿಸಲು ಮತ್ತು ಸಲ್ಲಿಸಲು Google ಮೂಲಕ ಸೈನ್ ಇನ್ ಮಾಡಿ.',
    statusSignedIn: (email) => `${email} ಆಗಿ ಸೈನ್ ಇನ್ ಆಗಿದ್ದೀರಿ.`,
    statusReadyNew: 'ಹೊಸ ಅರ್ಜಿಗೆ ಸಿದ್ಧವಾಗಿದೆ.',
    statusCompleteAll: 'ಮುಂದುವರಿಯುವ ಮೊದಲು ದಯವಿಟ್ಟು ಎಲ್ಲಾ ವಿವರಗಳನ್ನು ಭರ್ತಿ ಮಾಡಿ.',
    statusInvalidPhone: 'ಮಾನ್ಯ 10-ಅಂಕಿಯ ಭಾರತೀಯ ಮೊಬೈಲ್ ಸಂಖ್ಯೆಯನ್ನು ನಮೂದಿಸಿ.',
    statusSubmitting: 'ಸಲ್ಲಿಸಲಾಗುತ್ತಿದೆ…',
    statusRecorded: 'ಅರ್ಜಿ ಯಶಸ್ವಿಯಾಗಿ ದಾಖಲಾಗಿದೆ.',
    statusSignInRequired: 'ಸಲ್ಲಿಸುವ ಮೊದಲು ದಯವಿಟ್ಟು ಲಾಗಿನ್ ಪುಟದಲ್ಲಿ Google ಮೂಲಕ ಸೈನ್ ಇನ್ ಮಾಡಿ.',
    statusEmailSent: (email) => `${email} ಗೆ ದೃಢೀಕರಣ ಇಮೇಲ್ ಕಳುಹಿಸಲಾಗಿದೆ.`,
    statusEmailPending: (email, reason) => `ನಿಮ್ಮ ಅರ್ಜಿಯನ್ನು ${email} ಅಡಿಯಲ್ಲಿ ಉಳಿಸಲಾಗಿದೆ. ಇಮೇಲ್ ಸಕ್ರಿಯವಾಗಿಲ್ಲ: ${reason}`,
    statusRefNumber: (ref) => `ಉಲ್ಲೇಖ ಸಂಖ್ಯೆ: ${ref}`,
    statusRecognised: (val) => `ಗುರುತಿಸಲಾಗಿದೆ: “${val}”. ಮುಂದುವರಿಯುವ ಮೊದಲು ಪರಿಶೀಲಿಸಿ.`,
    statusOpeningMic: (label) => `${label} ಗಾಗಿ ಮೈಕ್ರೊಫೋನ್ ತೆರೆಯಲಾಗುತ್ತಿದೆ…`,
    statusHearing: (txt) => `ಕೇಳುತ್ತಿದೆ: “${txt}”`,
    statusSwitchingCloud: 'ಕ್ಲೌಡ್ ಧ್ವನಿ ಗುರುತಿಸುವಿಕೆಗೆ ಬದಲಾಯಿಸಲಾಗುತ್ತಿದೆ…',
    statusTranscribing: 'ನಿಮ್ಮ ಧ್ವನಿಯನ್ನು ಬರೆಯಲಾಗುತ್ತಿದೆ…',
    step1Kicker: 'ಹಂತ 1 / 3',
    step1Heading: 'ನಿಮಗೆ ಯಾವ ಪ್ರಮಾಣಪತ್ರ ಬೇಕು?',
    step1Desc: 'ನೀವು ಅರ್ಜಿ ಸಲ್ಲಿಸಲು ಬಯಸುವ ಸೇವೆಯನ್ನು ಆರಿಸಿ.',
    step1Footer: 'ಸಲ್ಲಿಸುವ ಮೊದಲು ನೀವು ಎಲ್ಲವನ್ನೂ ಪರಿಶೀಲಿಸಬಹುದು.',
    btnContinue: 'ಮುಂದುವರಿಯಿರಿ',
    certIncomeTitle: 'ಆದಾಯ ಪ್ರಮಾಣಪತ್ರ',
    certIncomeDesc: 'ಕುಟುಂಬ ಅಥವಾ ವೈಯಕ್ತಿಕ ಆದಾಯ ಪುರಾವೆ',
    certCasteTitle: 'ಜಾತಿ ಪ್ರಮಾಣಪತ್ರ',
    certCasteDesc: 'ಸಮುದಾಯ ವರ್ಗ ವಿವರಗಳು',
    certBirthTitle: 'ಜನನ ಪ್ರಮಾಣಪತ್ರ',
    certBirthDesc: 'ಜನನ ಮತ್ತು ಸ್ಥಳ ಮಾಹಿತಿ',
    certDomicileTitle: 'ವಾಸಸ್ಥಳ (ಡೊಮಿಸೈಲ್) ಪ್ರಮಾಣಪತ್ರ',
    certDomicileDesc: 'ರಾಜ್ಯ ವಾಸಸ್ಥಳ ವಿವರಗಳು',
    certLifeTitle: 'ಜೀವನ ಪ್ರಮಾಣಪತ್ರ',
    certLifeDesc: 'ಪಿಂಚಣಿದಾರರ ಪರಿಶೀಲನೆ ವಿವರಗಳು',
    certResidenceTitle: 'ನಿವಾಸ ಪ್ರಮಾಣಪತ್ರ',
    certResidenceDesc: 'ಪ್ರಸ್ತುತ ಸ್ಥಳೀಯ ವಿಳಾಸ ಪುರಾವೆ',
    certCharacterTitle: 'ನಡತೆ ಪ್ರಮಾಣಪತ್ರ',
    certCharacterDesc: 'ನಡವಳಿಕೆ ಮತ್ತು ಪರಿಶೀಲನೆ ಪುರಾವೆ',
    certSeniorTitle: 'ಹಿರಿಯ ನಾಗರಿಕ ಕಾರ್ಡ್',
    certSeniorDesc: '60+ ವಯಸ್ಸಿನ ಸೌಲಭ್ಯ ಮತ್ತು ಗುರುತು',
    certDisabilityTitle: 'ಅಂಗವೈಕಲ್ಯ ಪ್ರಮಾಣಪತ್ರ',
    certDisabilityDesc: 'UDID ಮತ್ತು ಅಂಗವೈಕಲ್ಯ ಬೆಂಬಲ ಪುರಾವೆ',
    certRationTitle: 'ಪಡಿತರ ಚೀಟಿ ನವೀಕರಣ',
    certRationDesc: 'ಕುಟುಂಬ ಮತ್ತು ಸದಸ್ಯರ ವಿವರಗಳು',
    step2Kicker: 'ಹಂತ 2 / 3',
    step2Heading: 'ನಿಮ್ಮ ಬಗ್ಗೆ ತಿಳಿಸಿ',
    step2Desc: 'ನಿಮ್ಮ ವಿವರಗಳನ್ನು ಭರ್ತಿ ಮಾಡಿ. ನೀವು ಟೈಪ್ ಅಥವಾ ಧ್ವನಿ ಇನ್‌ಪುಟ್ ಬಳಸಬಹುದು.',
    fullNameLabel: 'ಪೂರ್ಣ ಹೆಸರು',
    fullNamePlaceholder: 'ನಿಮ್ಮ ಪೂರ್ಣ ಹೆಸರನ್ನು ನಮೂದಿಸಿ',
    speakFullName: 'ನಿಮ್ಮ ಪೂರ್ಣ ಹೆಸರನ್ನು ಹೇಳಿ',
    nameHint: 'ಸರಿಯಾದ ಕಾಗುಣಿತ ಆರಿಸಲು ಸಾಧ್ಯವಿರುವ ಹೆಸರುಗಳನ್ನು ಓದಿ ಹೇಳುತ್ತೇವೆ.',
    fatherNameLabel: 'ತಂದೆ / ಪೋಷಕರ ಹೆಸರು',
    fatherNamePlaceholder: 'ಹೆಸರು ನಮೂದಿಸಿ',
    speakFatherName: 'ಪೋಷಕರ ಹೆಸರನ್ನು ಹೇಳಿ',
    phoneLabel: 'ಮೊಬೈಲ್ ಸಂಖ್ಯೆ',
    phonePlaceholder: '10-ಅಂಕಿಯ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ',
    speakPhone: 'ಮೊಬೈಲ್ ಸಂಖ್ಯೆಯನ್ನು ಹೇಳಿ',
    speakSpecific: 'ಪ್ರಮಾಣಪತ್ರದ ವಿವರವನ್ನು ಹೇಳಿ',
    btnBack: '← ಹಿಂದೆ',
    btnReview: 'ಅರ್ಜಿ ಪರಿಶೀಲಿಸಿ →',
    step3Kicker: 'ಹಂತ 3 / 3',
    step3Heading: 'ನಿಮ್ಮ ವಿವರಗಳನ್ನು ಪರಿಶೀಲಿಸಿ',
    step3Desc: 'ಸಲ್ಲಿಸುವ ಮೊದಲು ಎಲ್ಲವೂ ಸರಿಯಾಗಿದೆ ಎಂದು ಖಚಿತಪಡಿಸಿಕೊಳ್ಳಿ.',
    reviewCert: 'ಪ್ರಮಾಣಪತ್ರ',
    reviewNotice: 'ಈ ಪೋರ್ಟಲ್ ಡೆಮೊ ಸ್ವೀಕೃತಿಯನ್ನು ರಚಿಸುತ್ತದೆ. ಇದು ಅಧಿಕೃತ ಸರ್ಕಾರಿ ಪ್ರಮಾಣಪತ್ರವನ್ನು ನೀಡುವುದಿಲ್ಲ.',
    btnEditDetails: '← ವಿವರಗಳನ್ನು ತಿದ್ದುಪಡಿ ಮಾಡಿ',
    btnSubmit: 'ಅರ್ಜಿ ಸಲ್ಲಿಸಿ',
    successHeading: 'ಅರ್ಜಿ ದಾಖಲಾಗಿದೆ',
    btnNewApp: 'ಮತ್ತೊಂದು ಅರ್ಜಿ ಪ್ರಾರಂಭಿಸಿ',
    privacyNote: 'SAHAYAK ಡೆಮೊ • ಆಧಾರ್ ಸಂಖ್ಯೆ, ಬ್ಯಾಂಕ್ ವಿವರ ಅಥವಾ ಗೌಪ್ಯ ಮಾಹಿತಿಯನ್ನು ನಮೂದಿಸಬೇಡಿ.',
    footerTagline: 'ಹೆಚ್ಚು ಒಳಗೊಳ್ಳುವ ಡಿಜಿಟಲ್ ಅನುಭವಕ್ಕಾಗಿ ವಿನ್ಯಾಸಗೊಳಿಸಲಾಗಿದೆ.',
    themeToDark: 'ಡಾರ್ಕ್ ಮೋಡ್‌ಗೆ ಬದಲಾಯಿಸಿ',
    themeToLight: 'ಲೈಟ್ ಮೋಡ್‌ಗೆ ಬದಲಾಯಿಸಿ',
    btnAnnounceCerts: 'ಎಲ್ಲಾ ಆಯ್ಕೆಗಳನ್ನು ಕೇಳಿ',
    btnVoiceCert: 'ಧ್ವನಿ ಮೂಲಕ ಆರಿಸಿ',
    voiceCertLabel: 'ಪ್ರಮಾಣಪತ್ರ ಆಯ್ಕೆ',
    certVoiceHint: '1 ರಿಂದ 10 ಸಂಖ್ಯೆ ಅಥವಾ ಪ್ರಮಾಣಪತ್ರದ ಹೆಸರನ್ನು ಹೇಳಿ. "ಪುನರಾವರ್ತಿಸಿ" ಅಥವಾ "ಮುಂದುವರಿಯಿರಿ" ಎಂದೂ ಹೇಳಬಹುದು.',
    btnStopAudio: 'ನಿಲ್ಲಿಸಿ',
    btnRepeatOptions: 'ಆಯ್ಕೆಗಳನ್ನು ಪುನರಾವರ್ತಿಸಿ',
    repeatOptionsPrompt: 'ಎಲ್ಲಾ 10 ಪ್ರಮಾಣಪತ್ರ ಆಯ್ಕೆಗಳನ್ನು ಘೋಷಿಸಲಾಗಿದೆ.',
    statusAnnouncingCerts: 'ಎಲ್ಲಾ ಪ್ರಮಾಣಪತ್ರ ಆಯ್ಕೆಗಳನ್ನು ಓದಲಾಗುತ್ತಿದೆ…',
    statusAnnounceDone: 'ಎಲ್ಲಾ ಆಯ್ಕೆಗಳನ್ನು ಓದಲಾಗಿದೆ. ಧ್ವನಿ ಮೂಲಕ ಆರಿಸಿ ಅಥವಾ ಪುನರಾವರ್ತಿಸಿ ಒತ್ತಿ.',
    statusAnnounceStopped: 'ಘೋಷಣೆ ನಿಲ್ಲಿಸಲಾಗಿದೆ. ಧ್ವನಿ ಮೂಲಕ ಆರಿಸಿ ಅಥವಾ ಪುನರಾವರ್ತಿಸಿ ಒತ್ತಿ.',
    statusAutoplayBlocked: 'ನಿಮ್ಮ ಭಾಷೆಯಲ್ಲಿ ಎಲ್ಲಾ ಆಯ್ಕೆಗಳನ್ನು ಕೇಳಲು "ಎಲ್ಲಾ ಆಯ್ಕೆಗಳನ್ನು ಕೇಳಿ" ಒತ್ತಿ.',
    certAnnounceOption: (n, title, desc) => `ಆಯ್ಕೆ ${n}: ${title}. ${desc}.`,
    certAnnounceOutro: 'ಎಲ್ಲಾ ಆಯ್ಕೆಗಳನ್ನು ಘೋಷಿಸಲಾಗಿದೆ. ನಿಮ್ಮ ಆಯ್ಕೆಯನ್ನು ಹೇಳಲು ಧ್ವನಿ ಮೂಲಕ ಆರಿಸಿ ಒತ್ತಿ, ಅಥವಾ ಮತ್ತೆ ಕೇಳಲು ಆಯ್ಕೆಗಳನ್ನು ಪುನರಾವರ್ತಿಸಿ ಒತ್ತಿ.',
    statusCertVoiceSelected: (n, title) => `ಆಯ್ಕೆ ${n} ಆರಿಸಲಾಗಿದೆ: ${title}. ಮುಂದುವರಿಯಿರಿ ಒತ್ತಿ ಅಥವಾ ಹೇಳಿ.`,
    statusCertVoiceNoMatch: (txt) => `“${txt}” ಯಾವುದೇ ಪ್ರಮಾಣಪತ್ರಕ್ಕೆ ಹೊಂದಿಕೆಯಾಗಲಿಲ್ಲ. 1 ರಿಂದ 10 ಸಂಖ್ಯೆ ಅಥವಾ ಪ್ರಮಾಣಪತ್ರದ ಹೆಸರನ್ನು ಹೇಳಿ.`,
    statusCertVoiceContinuing: 'ನಿಮ್ಮ ವಿವರಗಳ ಹಂತಕ್ಕೆ ಹೋಗಲಾಗುತ್ತಿದೆ.',
    step2FirstFieldPrompt: (firstLabel) => `ದಯವಿಟ್ಟು ನಿಮ್ಮ ವಿವರಗಳನ್ನು ನಮೂದಿಸಿ. ಮೊದಲನೆಯದು: ${firstLabel}. ಮೈಕ್ರೊಫೋನ್ ಒತ್ತಿ ಅಥವಾ ಟೈಪ್ ಮಾಡಿ.`,
    nameCapturedPrompt: (label, name) => `${label}: ${name}. ದಯವಿಟ್ಟು ದೃಢೀಕರಿಸಿ ಅಥವಾ ಸರಿಯಾದ ಕಾಗುಣಿತ ಆರಿಸಿ.`,
    fieldSavedNextField: (label, val, nextLabel) => `${label}: ${val}. ಮುಂದಿನದು: ${nextLabel}. ಮೈಕ್ರೊಫೋನ್ ಒತ್ತಿ ಅಥವಾ ಟೈಪ್ ಮಾಡಿ.`,
    fieldSavedAllDone: (label, val) => `${label}: ${val}. ಎಲ್ಲಾ ವಿವರಗಳು ಭರ್ತಿಯಾಗಿವೆ. ಉತ್ತರಗಳನ್ನು ಪರೀಕ್ಷಿಸಲು ಅರ್ಜಿ ಪರಿಶೀಲಿಸಿ ಒತ್ತಿ.`,
    step3ReviewOutro: 'ಸಲ್ಲಿಸಲು ಅರ್ಜಿ ಸಲ್ಲಿಸಿ ಒತ್ತಿ.',
    btnDownloadTranscript: 'ಪ್ರತಿಲಿಪಿ ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ',
    certSpecific: {
      'Income Certificate': ['ವಾರ್ಷಿಕ ಕುಟುಂಬ ಆದಾಯ (₹)', 'ರೂಪಾಯಿಗಳಲ್ಲಿ ವಾರ್ಷಿಕ ಆದಾಯ ನಮೂದಿಸಿ'],
      'Caste Certificate': ['ಜಾತಿ ವರ್ಗ', 'ಉದಾ. SC, ST, OBC ಅಥವಾ General'],
      'Birth Certificate': ['ಜನನ ಸ್ಥಳ', 'ನಗರ, ಪಟ್ಟಣ ಅಥವಾ ಆಸ್ಪತ್ರೆ ನಮೂದಿಸಿ'],
      'Domicile Certificate': ['ರಾಜ್ಯದಲ್ಲಿ ವಾಸದ ವರ್ಷಗಳು', 'ಉದಾ. 12'],
      'Life Certificate': ['ಪಿಂಚಣಿ PPO ಸಂಖ್ಯೆ', 'PPO ಸಂಖ್ಯೆ ನಮೂದಿಸಿ'],
      'Residence Certificate': ['ಪ್ರಸ್ತುತ ವಾಸಸ್ಥಳ ವಿಳಾಸ', 'ಮನೆ ಸಂಖ್ಯೆ, ಬೀದಿ, ನಗರ ಮತ್ತು ಪಿನ್'],
      'Character Certificate': ['ಪ್ರಮಾಣಪತ್ರದ ಉದ್ದೇಶ', 'ಉದಾ. ಉದ್ಯೋಗ, ಪಾಸ್‌ಪೋರ್ಟ್ ಅಥವಾ ಶಿಕ್ಷಣ'],
      'Senior Citizen Card': ['ಜನ್ಮ ದಿನಾಂಕ (DD/MM/YYYY)', 'ಉದಾ. 14/08/1960'],
      'Disability Certificate': ['ಅಂಗವೈಕಲ್ಯ ಪ್ರಕಾರ / ಶೇಕಡಾವಾರು', 'ಉದಾ. ದೃಷ್ಟಿ ದೋಷ, 40%'],
      'Ration Card Update': ['ಪಡಿತರ ಚೀಟಿ ಸಂಖ್ಯೆ / ಸದಸ್ಯರು', 'ಉದಾ. KA-123456, 4 ಸದಸ್ಯರು']
    }
  },
  'ta-IN': {
    skipLink: 'விண்ணப்பத்திற்குச் செல்லவும்',
    brandSubtitle: 'தடைகளற்ற அணுகல்',
    signOut: 'வெளியேறு',
    heroEyebrow: 'எளிமை. உள்ளடக்கம். அணுகல்.',
    heroTitleAccent: 'தடைகளற்ற அணுகல்.',
    heroDesc: 'உங்கள் மொழியில் வழிகாட்டப்பட்ட கேள்விகள் மற்றும் குரல் உள்ளீட்டுடன் சான்றிதழ்களுக்கு விண்ணப்பிக்கவும்.',
    heroCta: 'விண்ணப்பத்தைத் தொடங்கவும்',
    secureNote: '◈ உங்கள் விண்ணப்பம் உங்கள் கணக்கில் பாதுகாப்பானது',
    trustVoiceTitle: 'குரல் உதவி',
    trustVoiceDesc: 'தட்டச்சு செய்வதற்குப் பதிலாக பேசுங்கள்',
    trustLangTitle: 'பன்மொழி',
    trustLangDesc: 'நீங்கள் தேர்ந்தெடுத்த மொழியில்',
    trustAccessTitle: 'அணுகக்கூடியது',
    trustAccessDesc: 'தெளிவான, நெகிழ்வான இடைமுகம்',
    workspaceEyebrow: 'விண்ணப்ப பணியிடம்',
    workspaceHeading: 'தொடங்குவோம்',
    workspaceDesc: 'விண்ணப்பத்தைப் பூர்த்தி செய்து பதில்களின் நகலுடன் உறுதிப்படுத்தல் மின்னஞ்சல் பெறுங்கள்.',
    sideStep1Title: 'சேவையைத் தேர்ந்தெடுக்கவும்',
    sideStep1Desc: 'சான்றிதழைத் தேர்ந்தெடுக்கவும்',
    sideStep2Title: 'உங்கள் விவரங்கள்',
    sideStep2Desc: 'வழிகாட்டப்பட்ட படிவம்',
    sideStep3Title: 'மதிப்பாய்வு & சமர்ப்பி',
    sideStep3Desc: 'பதில்களைச் சரிபார்க்கவும்',
    helpTitle: 'உதவி தேவையா?',
    helpDesc: 'பேச மைக்ரோஃபோனைப் பயன்படுத்தவும், அல்லது விருப்பங்களைக் கேட்க கேள் என்பதை அழுத்தவும்.',
    statusDefault: 'உங்கள் விண்ணப்பத்தைச் சேமிக்கவும் சமர்ப்பிக்கவும் Google மூலம் உள்நுழையவும்.',
    statusSignedIn: (email) => `${email} ஆக உள்நுழைந்துள்ளீர்கள்.`,
    statusReadyNew: 'புதிய விண்ணப்பத்திற்குத் தயார்.',
    statusCompleteAll: 'தொடர்வதற்கு முன் அனைத்து புலங்களையும் பூர்த்தி செய்யவும்.',
    statusInvalidPhone: 'சரியான 10 இலக்க இந்திய மொபைல் எண்ணை உள்ளிடவும்.',
    statusSubmitting: 'சமர்ப்பிக்கப்படுகிறது…',
    statusRecorded: 'விண்ணப்பம் வெற்றிகரமாகப் பதிவு செய்யப்பட்டது.',
    statusSignInRequired: 'சமர்ப்பிக்கும் முன் உள்நுழைவு பக்கத்தில் Google மூலம் உள்நுழையவும்.',
    statusEmailSent: (email) => `${email} க்கு உறுதிப்படுத்தல் மின்னஞ்சல் அனுப்பப்பட்டது.`,
    statusEmailPending: (email, reason) => `உங்கள் விண்ணப்பம் ${email} இன் கீழ் சேமிக்கப்பட்டது. மின்னஞ்சல் செயலில் இல்லை: ${reason}`,
    statusRefNumber: (ref) => `குறிப்பு எண்: ${ref}`,
    statusRecognised: (val) => `அடையாளம் காணப்பட்டது: “${val}”. தொடர்வதற்கு முன் சரிபார்க்கவும்.`,
    statusOpeningMic: (label) => `${label} க்காக மைக்ரோஃபோன் திறக்கப்படுகிறது…`,
    statusHearing: (txt) => `கேட்கிறது: “${txt}”`,
    statusSwitchingCloud: 'கிளவுட் குரல் அறிதலுக்கு மாறுகிறது…',
    statusTranscribing: 'உங்கள் குரல் எழுதப்படுகிறது…',
    step1Kicker: 'படி 1 / 3',
    step1Heading: 'உங்களுக்கு எந்த சான்றிதழ் தேவை?',
    step1Desc: 'நீங்கள் விண்ணப்பிக்க விரும்பும் சேவையைத் தேர்ந்தெடுக்கவும்.',
    step1Footer: 'சமர்ப்பிக்கும் முன் அனைத்தையும் சரிபார்க்கலாம்.',
    btnContinue: 'தொடரவும்',
    certIncomeTitle: 'வருமானச் சான்றிதழ்',
    certIncomeDesc: 'குடும்ப அல்லது தனிப்பட்ட வருமான சான்று',
    certCasteTitle: 'சாதிச் சான்றிதழ்',
    certCasteDesc: 'சமூக வகை விவரங்கள்',
    certBirthTitle: 'பிறப்புச் சான்றிதழ்',
    certBirthDesc: 'பிறப்பு மற்றும் இடத் தகவல்',
    certDomicileTitle: 'இருப்பிடச் சான்றிதழ் (டொமிசைல்)',
    certDomicileDesc: 'மாநில குடியிருப்பு தகவல்',
    certLifeTitle: 'வாழ்நாள் சான்றிதழ்',
    certLifeDesc: 'ஓய்வூதியர் சரிபார்ப்பு விவரங்கள்',
    certResidenceTitle: 'வசிப்பிடச் சான்றிதழ்',
    certResidenceDesc: 'தற்போதைய உள்ளூர் முகவரி சான்று',
    certCharacterTitle: 'நன்னடத்தைச் சான்றிதழ்',
    certCharacterDesc: 'நடத்தை மற்றும் சரிபார்ப்பு சான்று',
    certSeniorTitle: 'மூத்த குடிமக்கள் அட்டை',
    certSeniorDesc: '60+ வயது சலுகைகள் & அடையாள அட்டை',
    certDisabilityTitle: 'மாற்றுத்திறனாளி சான்றிதழ்',
    certDisabilityDesc: 'UDID & மாற்றுத்திறன் ஆதரவு சான்று',
    certRationTitle: 'ரேஷன் கார்டு புதுப்பிப்பு',
    certRationDesc: 'குடும்பம் மற்றும் உறுப்பினர் விவரங்கள்',
    step2Kicker: 'படி 2 / 3',
    step2Heading: 'உங்களைப் பற்றி சொல்லுங்கள்',
    step2Desc: 'விவரங்களை உள்ளிடவும். தட்டச்சு செய்யலாம் அல்லது குரல் உள்ளீட்டைப் பயன்படுத்தலாம்.',
    fullNameLabel: 'முழுப் பெயர்',
    fullNamePlaceholder: 'உங்கள் முழுப் பெயரை உள்ளிடவும்',
    speakFullName: 'உங்கள் முழுப் பெயரைப் பேசுங்கள்',
    nameHint: 'சரியான எழுத்துக்கூட்டலைத் தேர்ந்தெடுக்க பெயர்களை வாசித்துக் காட்டுவோம்.',
    fatherNameLabel: 'தந்தை / பாதுகாவலர் பெயர்',
    fatherNamePlaceholder: 'பெயரை உள்ளிடவும்',
    speakFatherName: 'பாதுகாவலர் பெயரைப் பேசுங்கள்',
    phoneLabel: 'மொபைல் எண்',
    phonePlaceholder: '10 இலக்க மொபைல் எண்',
    speakPhone: 'மொபைல் எண்ணைப் பேசுங்கள்',
    speakSpecific: 'சான்றிதழ் விவரத்தைப் பேசுங்கள்',
    btnBack: '← பின்செல்',
    btnReview: 'விண்ணப்பத்தை மதிப்பாய்வு செய்க →',
    step3Kicker: 'படி 3 / 3',
    step3Heading: 'உங்கள் விவரங்களைச் சரிபார்க்கவும்',
    step3Desc: 'சமர்ப்பிக்கும் முன் அனைத்தும் சரியாக உள்ளதா என உறுதிப்படுத்தவும்.',
    reviewCert: 'சான்றிதழ்',
    reviewNotice: 'இந்த தளம் டெமோ ஒப்புகை மட்டுமே உருவாக்குகிறது. அதிகாரப்பூர்வ அரசு சான்றிதழை வழங்காது.',
    btnEditDetails: '← விவரங்களைத் திருத்து',
    btnSubmit: 'விண்ணப்பத்தைச் சமர்ப்பி',
    successHeading: 'விண்ணப்பம் பதிவு செய்யப்பட்டது',
    btnNewApp: 'மற்றொரு விண்ணப்பத்தைத் தொடங்கவும்',
    privacyNote: 'SAHAYAK டெமோ • ஆதார் எண், வங்கி விவரம் அல்லது முக்கிய தகவல்களை உள்ளிட வேண்டாம்.',
    footerTagline: 'அனைவரையும் உள்ளடக்கிய டிஜிட்டல் அனுபவத்திற்காக வடிவமைக்கப்பட்டது.',
    themeToDark: 'இருள் பயன்முறைக்கு மாறு',
    themeToLight: 'ஒளி பயன்முறைக்கு மாறு',
    btnAnnounceCerts: 'அனைத்து விருப்பங்களையும் அறிவி',
    btnVoiceCert: 'குரல் மூலம் தேர்ந்தெடு',
    voiceCertLabel: 'சான்றிதழ் விருப்பம்',
    certVoiceHint: '1 முதல் 10 எண் அல்லது சான்றிதழ் பெயரைச் சொல்லவும். "மீண்டும்" அல்லது "தொடர்" என்றும் சொல்லலாம்.',
    btnStopAudio: 'நிறுத்து',
    btnRepeatOptions: 'விருப்பங்களை மீண்டும் கேள்',
    repeatOptionsPrompt: 'அனைத்து 10 சான்றிதழ் விருப்பங்களும் அறிவிக்கப்பட்டன.',
    statusAnnouncingCerts: 'அனைத்து சான்றிதழ் விருப்பங்களும் வாசிக்கப்படுகின்றன…',
    statusAnnounceDone: 'அனைத்து விருப்பங்களும் அறிவிக்கப்பட்டன. குரல் மூலம் தேர்ந்தெடு அல்லது மீண்டும் கேள் அழுத்தவும்.',
    statusAnnounceStopped: 'அறிவிப்பு நிறுத்தப்பட்டது. குரல் மூலம் தேர்ந்தெடு அல்லது மீண்டும் கேள் அழுத்தவும்.',
    statusAutoplayBlocked: 'உங்கள் மொழியில் அனைத்து விருப்பங்களையும் கேட்க "அனைத்து விருப்பங்களையும் அறிவி" அழுத்தவும்.',
    certAnnounceOption: (n, title, desc) => `விருப்பம் ${n}: ${title}. ${desc}.`,
    certAnnounceOutro: 'அனைத்து விருப்பங்களும் அறிவிக்கப்பட்டன. குரல் மூலம் தேர்ந்தெடுக்க குரல் பொத்தானை அழுத்தவும், அல்லது மீண்டும் கேட்க விருப்பங்களை மீண்டும் கேள் அழுத்தவும்.',
    statusCertVoiceSelected: (n, title) => `விருப்பம் ${n} தேர்ந்தெடுக்கப்பட்டது: ${title}. தொடரவும் அழுத்தவும் அல்லது சொல்லவும்.`,
    statusCertVoiceNoMatch: (txt) => `“${txt}” எந்தச் சான்றிதழுடனும் பொருந்தவில்லை. 1 முதல் 10 எண் அல்லது சான்றிதழ் பெயரைச் சொல்லவும்.`,
    statusCertVoiceContinuing: 'உங்கள் விவரங்கள் படிக்குச் செல்கிறோம்.',
    step2FirstFieldPrompt: (firstLabel) => `உங்கள் விவரங்களை உள்ளிடவும். முதலில்: ${firstLabel}. மைக்ரோஃபோனை அழுத்தவும் அல்லது தட்டச்சு செய்யவும்.`,
    nameCapturedPrompt: (label, name) => `${label}: ${name}. உறுதிப்படுத்தவும் அல்லது சரியான எழுத்துக்கூட்டலைத் தேர்ந்தெடுக்கவும்.`,
    fieldSavedNextField: (label, val, nextLabel) => `${label}: ${val}. அடுத்து: ${nextLabel}. மைக்ரோஃபோனை அழுத்தவும் அல்லது தட்டச்சு செய்யவும்.`,
    fieldSavedAllDone: (label, val) => `${label}: ${val}. அனைத்து விவரங்களும் பூர்த்தியாயின. சரிபார்க்க விண்ணப்பத்தை மதிப்பாய்வு செய்க அழுத்தவும்.`,
    step3ReviewOutro: 'சமர்ப்பிக்க விண்ணப்பத்தைச் சமர்ப்பி அழுத்தவும்.',
    btnDownloadTranscript: 'நகலைப் பதிவிறக்கு',
    certSpecific: {
      'Income Certificate': ['ஆண்டு குடும்ப வருமானம் (₹)', 'ரூபாயில் ஆண்டு வருமானத்தை உள்ளிடவும்'],
      'Caste Certificate': ['சாதி வகை', 'எ.கா. SC, ST, OBC அல்லது General'],
      'Birth Certificate': ['பிறந்த இடம்', 'நகரம், ஊர் அல்லது மருத்துவமனை'],
      'Domicile Certificate': ['மாநிலத்தில் வசித்த ஆண்டுகள்', 'எ.கா. 12'],
      'Life Certificate': ['ஓய்வூதிய PPO எண்', 'PPO எண்ணை உள்ளிடவும்'],
      'Residence Certificate': ['தற்போதைய வசிப்பிட முகவரி', 'வீட்டு எண், தெரு, நகரம் & பின்கோடு'],
      'Character Certificate': ['சான்றிதழின் நோக்கம்', 'எ.கா. வேலை, பாஸ்போர்ட் அல்லது கல்வி'],
      'Senior Citizen Card': ['பிறந்த தேதி (DD/MM/YYYY)', 'எ.கா. 14/08/1960'],
      'Disability Certificate': ['மாற்றுத்திறன் வகை / சதவீதம்', 'எ.கா. பார்வைக் குறைபாடு, 40%'],
      'Ration Card Update': ['ரேஷன் கார்டு எண் / உறுப்பினர்கள்', 'எ.கா. KA-123456, 4 உறுப்பினர்கள்']
    }
  },
  'te-IN': {
    skipLink: 'దరఖాస్తుకు వెళ్లండి',
    brandSubtitle: 'అడ్డంకులు లేని యాక్సెస్',
    signOut: 'సైన్ అవుట్',
    heroEyebrow: 'సరళం. సమగ్రం. అందుబాటులో.',
    heroTitleAccent: 'అడ్డంకులు లేని యాక్సెస్.',
    heroDesc: 'మీ భాషలో మార్గనిర్దేశ ప్రశ్నలు మరియు వాయిస్ ఇన్‌పుట్‌తో సర్టిఫికెట్ల కోసం దరఖాస్తు చేయండి.',
    heroCta: 'దరఖాస్తు ప్రారంభించండి',
    secureNote: '◈ మీ దరఖాస్తు మీ ఖాతాకు మాత్రమే సురక్షితం',
    trustVoiceTitle: 'వాయిస్ సహాయం',
    trustVoiceDesc: 'టైప్ చేయకుండా మాట్లాడండి',
    trustLangTitle: 'బహుభాషా',
    trustLangDesc: 'మీరు ఎంచుకున్న భాషలో',
    trustAccessTitle: 'సులభ యాక్సెస్',
    trustAccessDesc: 'స్పష్టమైన, అనుకూల ఇంటర్‌ఫేస్',
    workspaceEyebrow: 'దరఖాస్తు కార్యస్థలం',
    workspaceHeading: 'ప్రారంభిద్దాం',
    workspaceDesc: 'మీ దరఖాస్తును పూర్తి చేసి పూర్తి ట్రాన్స్‌క్రిప్ట్‌తో నిర్ధారణ ఇమెయిల్ పొందండి.',
    sideStep1Title: 'సేవను ఎంచుకోండి',
    sideStep1Desc: 'మీ సర్టిఫికెట్ ఎంచుకోండి',
    sideStep2Title: 'మీ వివరాలు',
    sideStep2Desc: 'మార్గనిర్దేశ ఫారమ్',
    sideStep3Title: 'సమీక్షించి సమర్పించండి',
    sideStep3Desc: 'మీ సమాధానాలను తనిఖీ చేయండి',
    helpTitle: 'చిన్న సహాయం కావాలా?',
    helpDesc: 'మాట్లాడటానికి మైక్రోఫోన్ వాడండి లేదా ఎంపికలను వినడానికి వినండి నొక్కండి.',
    statusDefault: 'మీ దరఖాస్తును సేవ్ చేసి సమర్పించడానికి Google తో సైన్ ఇన్ చేయండి.',
    statusSignedIn: (email) => `${email} గా సైన్ ఇన్ అయ్యారు.`,
    statusReadyNew: 'కొత్త దరఖాస్తుకు సిద్ధంగా ఉంది.',
    statusCompleteAll: 'కొనసాగే ముందు దయచేసి అన్ని వివరాలను పూరించండి.',
    statusInvalidPhone: 'సరైన 10 అంకెల భారతీయ మొబైల్ నంబర్ నమోదు చేయండి.',
    statusSubmitting: 'సమర్పించబడుతోంది…',
    statusRecorded: 'దరఖాస్తు విజయవంతంగా నమోదైంది.',
    statusSignInRequired: 'సమర్పించే ముందు దయచేసి లాగిన్ పేజీలో Google తో సైన్ ఇన్ చేయండి.',
    statusEmailSent: (email) => `${email} కు నిర్ధారణ ఇమెయిల్ పంపబడింది.`,
    statusEmailPending: (email, reason) => `మీ దరఖాస్తు ${email} కింద సేవ్ చేయబడింది. ఇమెయిల్ సక్రియంగా లేదు: ${reason}`,
    statusRefNumber: (ref) => `రిఫరెన్స్ నంబర్: ${ref}`,
    statusRecognised: (val) => `గుర్తించబడింది: “${val}”. కొనసాగే ముందు సరిచూసుకోండి.`,
    statusOpeningMic: (label) => `${label} కోసం మైక్రోఫోన్ తెరుచుకుంటోంది…`,
    statusHearing: (txt) => `వింటోంది: “${txt}”`,
    statusSwitchingCloud: 'క్లౌడ్ వాయిస్ గుర్తింపుకు మారుతోంది…',
    statusTranscribing: 'మీ వాయిస్ రాయబడుతోంది…',
    step1Kicker: 'దశ 1 / 3',
    step1Heading: 'మీకు ఏ సర్టిఫికెట్ కావాలి?',
    step1Desc: 'మీరు దరఖాస్తు చేయాలనుకుంటున్న సేవను ఎంచుకోండి.',
    step1Footer: 'సమర్పించే ముందు మీరు అన్నీ సమీక్షించవచ్చు.',
    btnContinue: 'కొనసాగండి',
    certIncomeTitle: 'ఆదాయ ధృవీకరణ పత్రం',
    certIncomeDesc: 'కుటుంబ లేదా వ్యక్తిగత ఆదాయ రుజువు',
    certCasteTitle: 'కుల ధృవీకరణ పత్రం',
    certCasteDesc: 'సామాజిక వర్గ వివరాలు',
    certBirthTitle: 'జనన ధృవీకరణ పత్రం',
    certBirthDesc: 'జనన మరియు స్థల సమాచారం',
    certDomicileTitle: 'స్థానికత (డొమిసైల్) సర్టిఫికెట్',
    certDomicileDesc: 'రాష్ట్ర నివాస సమాచారం',
    certLifeTitle: 'జీవన ధృవీకరణ పత్రం',
    certLifeDesc: 'పెన్షనర్ ధృవీకరణ వివరాలు',
    certResidenceTitle: 'నివాస ధృవీకరణ పత్రం',
    certResidenceDesc: 'ప్రస్తుత స్థానిక చిరునామా రుజువు',
    certCharacterTitle: 'నడవడిక ధృవీకరణ పత్రం',
    certCharacterDesc: 'ప్రవర్తన & ధృవీకరణ రుజువు',
    certSeniorTitle: 'సీనియర్ సిటిజన్ కార్డ్',
    certSeniorDesc: '60+ వయస్సు ప్రయోజనాలు & ఐడి',
    certDisabilityTitle: 'వైకల్య ధృవీకరణ పత్రం',
    certDisabilityDesc: 'UDID & వైకల్య మద్దతు రుజువు',
    certRationTitle: 'రేషన్ కార్డ్ అప్‌డేట్',
    certRationDesc: 'కుటుంబం & సభ్యుల వివరాలు',
    step2Kicker: 'దశ 2 / 3',
    step2Heading: 'మీ గురించి చెప్పండి',
    step2Desc: 'మీ వివరాలను నమోదు చేయండి. టైప్ చేయవచ్చు లేదా వాయిస్ ఇన్‌పుట్ వాడవచ్చు.',
    fullNameLabel: 'పూర్తి పేరు',
    fullNamePlaceholder: 'మీ పూర్తి పేరును నమోదు చేయండి',
    speakFullName: 'మీ పూర్తి పేరు చెప్పండి',
    nameHint: 'సరైన స్పెల్లింగ్ ఎంచుకోవడానికి సాధ్యమైన పేర్లను మేము చదువుతాము.',
    fatherNameLabel: 'తండ్రి / సంరక్షకుల పేరు',
    fatherNamePlaceholder: 'పేరు నమోదు చేయండి',
    speakFatherName: 'సంరక్షకుల పేరు చెప్పండి',
    phoneLabel: 'మొబైల్ నంబర్',
    phonePlaceholder: '10 అంకెల మొబైల్ నంబర్',
    speakPhone: 'మొబైల్ నంబర్ చెప్పండి',
    speakSpecific: 'సర్టిఫికెట్ వివరాలు చెప్పండి',
    btnBack: '← వెనుకకు',
    btnReview: 'దరఖాస్తును సమీక్షించండి →',
    step3Kicker: 'దశ 3 / 3',
    step3Heading: 'మీ వివరాలను సమీక్షించండి',
    step3Desc: 'సమర్పించే ముందు అన్నీ సరైనవని నిర్ధారించుకోండి.',
    reviewCert: 'సర్టిఫికెట్',
    reviewNotice: 'ఈ పోర్టల్ డెమో రసీదును మాత్రమే సృష్టిస్తుంది. ఇది అధికారిక ప్రభుత్వ సర్టిఫికెట్ కాదు.',
    btnEditDetails: '← వివరాలను సవరించండి',
    btnSubmit: 'దరఖాస్తు సమర్పించండి',
    successHeading: 'దరఖాస్తు నమోదైంది',
    btnNewApp: 'మరో దరఖాస్తు ప్రారంభించండి',
    privacyNote: 'SAHAYAK డెమో • ఆధార్ నంబర్లు, బ్యాంక్ వివరాలు లేదా సున్నిత సమాచారాన్ని నమోదు చేయవద్దు.',
    footerTagline: 'మరింత సమగ్రమైన డిజిటల్ అనుభవం కోసం రూపొందించబడింది.',
    themeToDark: 'డార్క్ మోడ్‌కి మారండి',
    themeToLight: 'లైట్ మోడ్‌కి మారండి',
    btnAnnounceCerts: 'అన్ని ఎంపికలను వినండి',
    btnVoiceCert: 'వాయిస్ ద్వారా ఎంచుకోండి',
    voiceCertLabel: 'సర్టిఫికెట్ ఎంపిక',
    certVoiceHint: '1 నుండి 10 సంఖ్య లేదా సర్టిఫికెట్ పేరు చెప్పండి. "మళ్లీ" లేదా "కొనసాగండి" అని కూడా చెప్పవచ్చు.',
    btnStopAudio: 'ఆపండి',
    btnRepeatOptions: 'ఎంపికలను మళ్లీ వినండి',
    repeatOptionsPrompt: 'మొత్తం 10 సర్టిఫికెట్ ఎంపికలు ప్రకటించబడ్డాయి.',
    statusAnnouncingCerts: 'అన్ని సర్టిఫికెట్ ఎంపికలను చదువుతున్నాము…',
    statusAnnounceDone: 'అన్ని ఎంపికలు పూర్తయ్యాయి. వాయిస్ ద్వారా ఎంచుకోండి లేదా మళ్లీ వినండి నొక్కండి.',
    statusAnnounceStopped: 'ప్రకటన ఆపివేయబడింది. వాయిస్ ద్వారా ఎంచుకోండి లేదా మళ్లీ వినండి నొక్కండి.',
    statusAutoplayBlocked: 'మీ భాషలో అన్ని ఎంపికలను వినడానికి "అన్ని ఎంపికలను వినండి" నొక్కండి.',
    certAnnounceOption: (n, title, desc) => `ఎంపిక ${n}: ${title}. ${desc}.`,
    certAnnounceOutro: 'అన్ని ఎంపికలు ప్రకటించబడ్డాయి. మీ ఎంపికను చెప్పడానికి వాయిస్ ద్వారా ఎంచుకోండి నొక్కండి, లేదా మళ్లీ వినడానికి ఎంపికలను మళ్లీ వినండి నొక్కండి.',
    statusCertVoiceSelected: (n, title) => `ఎంపిక ${n} ఎంచుకోబడింది: ${title}. కొనసాగండి నొక్కండి లేదా చెప్పండి.`,
    statusCertVoiceNoMatch: (txt) => `“${txt}” ఏ సర్టిఫికెట్‌తోనూ సరిపోలలేదు. 1 నుండి 10 సంఖ్య లేదా సర్టిఫికెట్ పేరు చెప్పండి.`,
    statusCertVoiceContinuing: 'మీ వివరాల దశకు వెళ్తున్నాము.',
    step2FirstFieldPrompt: (firstLabel) => `దయచేసి మీ వివరాలను నమోదు చేయండి. మొదటిది: ${firstLabel}. మైక్రోఫోన్ నొక్కండి లేదా టైప్ చేయండి.`,
    nameCapturedPrompt: (label, name) => `${label}: ${name}. దయచేసి నిర్ధారించండి లేదా సరైన స్పెల్లింగ్ ఎంచుకోండి.`,
    fieldSavedNextField: (label, val, nextLabel) => `${label}: ${val}. తదుపరి: ${nextLabel}. మైక్రోఫోన్ నొక్కండి లేదా టైప్ చేయండి.`,
    fieldSavedAllDone: (label, val) => `${label}: ${val}. అన్ని వివరాలు పూర్తయ్యాయి. తనిఖీ చేయడానికి దరఖాస్తును సమీక్షించండి నొక్కండి.`,
    step3ReviewOutro: 'సమర్పించడానికి దరఖాస్తు సమర్పించండి నొక్కండి.',
    btnDownloadTranscript: 'ట్రాన్స్‌క్రిప్ట్ డౌన్‌లోడ్',
    certSpecific: {
      'Income Certificate': ['వార్షిక కుటుంబ ఆదాయం (₹)', 'రూపాయలలో వార్షిక ఆదాయం నమోదు చేయండి'],
      'Caste Certificate': ['కుల వర్గం', 'ఉదా. SC, ST, OBC లేదా General'],
      'Birth Certificate': ['జన్మ స్థలం', 'పట్టణం, నగరం లేదా ఆసుపత్రి'],
      'Domicile Certificate': ['రాష్ట్రంలో నివాస సంవత్సరాలు', 'ఉదా. 12'],
      'Life Certificate': ['పెన్షన్ PPO నంబర్', 'PPO నంబర్ నమోదు చేయండి'],
      'Residence Certificate': ['ప్రస్తుత నివాస చిరునామా', 'ఇంటి నంబర్, వీధి, నగరం & పిన్'],
      'Character Certificate': ['సర్టిఫికెట్ ఉద్దేశ్యం', 'ఉదా. ఉద్యోగం, పాస్‌పోర్ట్ లేదా విద్య'],
      'Senior Citizen Card': ['పుట్టిన తేదీ (DD/MM/YYYY)', 'ఉదా. 14/08/1960'],
      'Disability Certificate': ['వైకల్యం రకం / శాతం', 'ఉదా. దృష్టి లోపం, 40%'],
      'Ration Card Update': ['రేషన్ కార్డ్ నంబర్ / సభ్యులు', 'ఉదా. KA-123456, 4 సభ్యులు']
    }
  },
  'ml-IN': {
    skipLink: 'അപേക്ഷയിലേക്ക് പോകുക',
    brandSubtitle: 'തടസ്സങ്ങളില്ലാത്ത പ്രവേശനം',
    signOut: 'സൈൻ ഔട്ട്',
    heroEyebrow: 'ലളിതം. സമഗ്രം. പ്രാപ്യം.',
    heroTitleAccent: 'തടസ്സങ്ങളില്ലാത്ത പ്രവേശനം.',
    heroDesc: 'നിങ്ങളുടെ ഭാഷയിൽ നിർദ്ദേശിത ചോദ്യങ്ങളും വോയ്‌സ് ഇൻപുട്ടും ഉപയോഗിച്ച് സർട്ടിഫിക്കറ്റുകൾക്കായി അപേക്ഷിക്കൂ.',
    heroCta: 'അപേക്ഷ ആരംഭിക്കുക',
    secureNote: '◈ നിങ്ങളുടെ അപേക്ഷ നിങ്ങളുടെ അക്കൗണ്ടിൽ സുരക്ഷിതമാണ്',
    trustVoiceTitle: 'വോയ്‌സ് സഹായം',
    trustVoiceDesc: 'ടൈപ്പ് ചെയ്യുന്നതിനു പകരം സംസാരിക്കൂ',
    trustLangTitle: 'ബഹുഭാഷ',
    trustLangDesc: 'നിങ്ങൾ തിരഞ്ഞെടുത്ത ഭാഷയിൽ',
    trustAccessTitle: 'സൗഹൃദപരം',
    trustAccessDesc: 'വ്യക്തവും അനുയോജ്യവുമായ ഇന്റർഫേസ്',
    workspaceEyebrow: 'അപേക്ഷാ വർക്ക്‌സ്പേസ്',
    workspaceHeading: 'നമുക്ക് തുടങ്ങാം',
    workspaceDesc: 'അപേക്ഷ പൂർത്തിയാക്കി ഉത്തര വിവരങ്ങളോടെ സ്ഥിരീകരണ ഇമെയിൽ നേടുക.',
    sideStep1Title: 'സേവനം തിരഞ്ഞെടുക്കുക',
    sideStep1Desc: 'സർട്ടിഫിക്കറ്റ് തിരഞ്ഞെടുക്കുക',
    sideStep2Title: 'നിങ്ങളുടെ വിവരങ്ങൾ',
    sideStep2Desc: 'വഴികാട്ടിയായ ഫോം',
    sideStep3Title: 'പരിശോധിച്ച് സമർപ്പിക്കുക',
    sideStep3Desc: 'ഉത്തരങ്ങൾ പരിശോധിക്കുക',
    helpTitle: 'സഹായം വേണോ?',
    helpDesc: 'സംസാരിക്കാൻ മൈക്രോഫോൺ ഉപയോഗിക്കുക, അല്ലെങ്കിൽ ഓപ്ഷനുകൾ കേൾക്കാൻ കേൾക്കുക അമർത്തുക.',
    statusDefault: 'നിങ്ങളുടെ അപേക്ഷ സേവ് ചെയ്യാനും സമർപ്പിക്കാനും Google ഉപയോഗിച്ച് സൈൻ ഇൻ ചെയ്യുക.',
    statusSignedIn: (email) => `${email} ആയി സൈൻ ഇൻ ചെയ്തു.`,
    statusReadyNew: 'പുതിയ അപേക്ഷയ്ക്ക് തയ്യാർ.',
    statusCompleteAll: 'തുടരുന്നതിന് മുമ്പ് ദയവായി എല്ലാ വിവരങ്ങളും പൂരിപ്പിക്കുക.',
    statusInvalidPhone: 'സാധുവായ 10 അക്ക ഇന്ത്യൻ മൊബൈൽ നമ്പർ നൽകുക.',
    statusSubmitting: 'സമർപ്പിക്കുന്നു…',
    statusRecorded: 'അപേക്ഷ വിജയകരമായി രേഖപ്പെടുത്തി.',
    statusSignInRequired: 'സമർപ്പിക്കുന്നതിന് മുമ്പ് ലോഗിൻ പേജിൽ Google ഉപയോഗിച്ച് സൈൻ ഇൻ ചെയ്യുക.',
    statusEmailSent: (email) => `${email} ലേക്ക് സ്ഥിരീകരണ ഇമെയിൽ അയച്ചു.`,
    statusEmailPending: (email, reason) => `നിങ്ങളുടെ അപേക്ഷ ${email} കീഴിൽ സേവ് ചെയ്തു. ഇമെയിൽ സജീവമല്ല: ${reason}`,
    statusRefNumber: (ref) => `റഫറൻസ് നമ്പർ: ${ref}`,
    statusRecognised: (val) => `തിരിച്ചറിഞ്ഞു: “${val}”. തുടരുന്നതിന് മുമ്പ് പരിശോധിക്കുക.`,
    statusOpeningMic: (label) => `${label} നായി മൈക്രോഫോൺ തുറക്കുന്നു…`,
    statusHearing: (txt) => `കേൾക്കുന്നു: “${txt}”`,
    statusSwitchingCloud: 'ക്ലൗഡ് വോയ്‌സ് തിരിച്ചറിയലിലേക്ക് മാറുന്നു…',
    statusTranscribing: 'നിങ്ങളുടെ ശബ്ദം എഴുതുന്നു…',
    step1Kicker: 'ഘട്ടം 1 / 3',
    step1Heading: 'ഏത് സർട്ടിഫിക്കറ്റാണ് നിങ്ങൾക്ക് വേണ്ടത്?',
    step1Desc: 'അപേക്ഷിക്കാൻ ആഗ്രഹിക്കുന്ന സേവനം തിരഞ്ഞെടുക്കുക.',
    step1Footer: 'സമർപ്പിക്കുന്നതിന് മുമ്പ് എല്ലാം പരിശോധിക്കാം.',
    btnContinue: 'തുടരുക',
    certIncomeTitle: 'വരുമാന സർട്ടിഫിക്കറ്റ്',
    certIncomeDesc: 'കുടുംബ അല്ലെങ്കിൽ വ്യക്തിഗത വരുമാന തെളിവ്',
    certCasteTitle: 'ജാതി സർട്ടിഫിക്കറ്റ്',
    certCasteDesc: 'സമുദായ വിഭാഗ വിവരങ്ങൾ',
    certBirthTitle: 'ജനന സർട്ടിഫിക്കറ്റ്',
    certBirthDesc: 'ജനനവും സ്ഥലവും സംബന്ധിച്ച വിവരം',
    certDomicileTitle: 'ഡൊമിസൈൽ സർട്ടിഫിക്കറ്റ്',
    certDomicileDesc: 'സംസ്ഥാന താമസ വിവരങ്ങൾ',
    certLifeTitle: 'ലൈഫ് സർട്ടിഫിക്കറ്റ്',
    certLifeDesc: 'പെൻഷൻ പരിശോധന വിവരങ്ങൾ',
    certResidenceTitle: 'റെസിഡൻസ് സർട്ടിഫിക്കറ്റ്',
    certResidenceDesc: 'നിലവിലെ പ്രാദേശിക വിലാസ തെളിവ്',
    certCharacterTitle: 'സ്വഭാവ സർട്ടിഫിക്കറ്റ്',
    certCharacterDesc: 'നടപടി & പരിശോധന തെളിവ്',
    certSeniorTitle: 'സീനിയർ സിറ്റിസൺ കാർഡ്',
    certSeniorDesc: '60+ ആനുകൂല്യങ്ങളും തിരിച്ചറിയലും',
    certDisabilityTitle: 'ഭിന്നശേഷി സർട്ടിഫിക്കറ്റ്',
    certDisabilityDesc: 'UDID & ഭിന്നശേഷി പിന്തുണ തെളിവ്',
    certRationTitle: 'റേഷൻ കാർഡ് അപ്‌ഡേറ്റ്',
    certRationDesc: 'കുടുംബ & അംഗ വിവരങ്ങൾ',
    step2Kicker: 'ഘട്ടം 2 / 3',
    step2Heading: 'നിങ്ങളെക്കുറിച്ച് പറയൂ',
    step2Desc: 'വിവരങ്ങൾ നൽകുക. ടൈപ്പ് ചെയ്യുകയോ വോയ്‌സ് ഇൻപുട്ട് ഉപയോഗിക്കുകയോ ചെയ്യാം.',
    fullNameLabel: 'പൂർണ്ണമായ പേര്',
    fullNamePlaceholder: 'നിങ്ങളുടെ പൂർണ്ണമായ പേര് നൽകുക',
    speakFullName: 'നിങ്ങളുടെ പൂർണ്ണമായ പേര് പറയുക',
    nameHint: 'ശരിയായ അക്ഷരവിന്യാസം തിരഞ്ഞെടുക്കാൻ ഞങ്ങൾ സാധ്യതയുള്ള പേരുകൾ വായിക്കും.',
    fatherNameLabel: 'പിതാവിന്റെ / രക്ഷിതാവിന്റെ പേര്',
    fatherNamePlaceholder: 'പേര് നൽകുക',
    speakFatherName: 'രക്ഷിതാവിന്റെ പേര് പറയുക',
    phoneLabel: 'മൊബൈൽ നമ്പർ',
    phonePlaceholder: '10 അക്ക മൊബൈൽ നമ്പർ',
    speakPhone: 'മൊബൈൽ നമ്പർ പറയുക',
    speakSpecific: 'സർട്ടിഫിക്കറ്റ് വിവരങ്ങൾ പറയുക',
    btnBack: '← പിന്നിലേക്ക്',
    btnReview: 'അപേക്ഷ പരിശോധിക്കുക →',
    step3Kicker: 'ഘട്ടം 3 / 3',
    step3Heading: 'വിവരങ്ങൾ പരിശോധിക്കുക',
    step3Desc: 'സമർപ്പിക്കുന്നതിന് മുമ്പ് എല്ലാം ശരിയാണെന്ന് ഉറപ്പാക്കുക.',
    reviewCert: 'സർട്ടിഫിക്കറ്റ്',
    reviewNotice: 'ഈ പോർട്ടൽ ഒരു ഡെമോ രസീത് മാത്രമാണ് സൃഷ്ടിക്കുന്നത്. ഇത് ഔദ്യോഗിക സർക്കാർ സർട്ടിഫിക്കറ്റല്ല.',
    btnEditDetails: '← വിവരങ്ങൾ തിരുത്തുക',
    btnSubmit: 'അപേക്ഷ സമർപ്പിക്കുക',
    successHeading: 'അപേക്ഷ രേഖപ്പെടുത്തി',
    btnNewApp: 'മറ്റൊരു അപേക്ഷ ആരംഭിക്കുക',
    privacyNote: 'SAHAYAK ഡെമോ • ആധാർ നമ്പറുകൾ, ബാങ്ക് വിവരങ്ങൾ എന്നിവ നൽകരുത്.',
    footerTagline: 'കൂടുതൽ സമഗ്രമായ ഡിജിറ്റൽ അനുഭവത്തിനായി രൂപകൽപ്പന ചെയ്തത്.',
    themeToDark: 'ഡാർക്ക് മോഡിലേക്ക് മാറുക',
    themeToLight: 'ലൈറ്റ് മോഡിലേക്ക് മാറുക',
    btnAnnounceCerts: 'എല്ലാ ഓപ്ഷനുകളും കേൾക്കുക',
    btnVoiceCert: 'ശബ്ദത്തിലൂടെ തിരഞ്ഞെടുക്കുക',
    voiceCertLabel: 'സർട്ടിഫിക്കറ്റ് തിരഞ്ഞെടുപ്പ്',
    certVoiceHint: '1 മുതൽ 10 വരെ നമ്പർ അല്ലെങ്കിൽ സർട്ടിഫിക്കറ്റ് പേര് പറയുക. "ആവർത്തിക്കുക" അല്ലെങ്കിൽ "തുടരുക" എന്നും പറയാം.',
    btnStopAudio: 'നിർത്തുക',
    btnRepeatOptions: 'ഓപ്ഷനുകൾ ആവർത്തിക്കുക',
    repeatOptionsPrompt: 'എല്ലാ 10 സർട്ടിഫിക്കറ്റ് ഓപ്ഷനുകളും പ്രഖ്യാപിച്ചു.',
    statusAnnouncingCerts: 'എല്ലാ സർട്ടിഫിക്കറ്റ് ഓപ്ഷനുകളും വായിക്കുന്നു…',
    statusAnnounceDone: 'എല്ലാ ഓപ്ഷനുകളും പ്രഖ്യാപിച്ചു. ശബ്ദത്തിലൂടെ തിരഞ്ഞെടുക്കുക അല്ലെങ്കിൽ ആവർത്തിക്കുക അമർത്തുക.',
    statusAnnounceStopped: 'പ്രഖ്യാപനം നിർത്തി. ശബ്ദത്തിലൂടെ തിരഞ്ഞെടുക്കുക അല്ലെങ്കിൽ ആവർത്തിക്കുക അമർത്തുക.',
    statusAutoplayBlocked: 'നിങ്ങളുടെ ഭാഷയിൽ എല്ലാ ഓപ്ഷനുകളും കേൾക്കാൻ "എല്ലാ ഓപ്ഷനുകളും കേൾക്കുക" അമർത്തുക.',
    certAnnounceOption: (n, title, desc) => `ഓപ്ഷൻ ${n}: ${title}. ${desc}.`,
    certAnnounceOutro: 'എല്ലാ ഓപ്ഷനുകളും പ്രഖ്യാപിച്ചു. നിങ്ങളുടെ തിരഞ്ഞെടുപ്പ് പറയാൻ ശബ്ദത്തിലൂടെ തിരഞ്ഞെടുക്കുക അമർത്തുക, അല്ലെങ്കിൽ വീണ്ടും കേൾക്കാൻ ഓപ്ഷനുകൾ ആവർത്തിക്കുക അമർത്തുക.',
    statusCertVoiceSelected: (n, title) => `ഓപ്ഷൻ ${n} തിരഞ്ഞെടുത്തു: ${title}. തുടരുക അമർത്തുക അല്ലെങ്കിൽ പറയുക.`,
    statusCertVoiceNoMatch: (txt) => `“${txt}” ഒരു സർട്ടിഫിക്കറ്റുമായും പൊരുത്തപ്പെട്ടില്ല. 1 മുതൽ 10 വരെ നമ്പർ അല്ലെങ്കിൽ സർട്ടിഫിക്കറ്റ് പേര് പറയുക.`,
    statusCertVoiceContinuing: 'നിങ്ങളുടെ വിവരങ്ങളുടെ ഘട്ടത്തിലേക്ക് പോകുന്നു.',
    step2FirstFieldPrompt: (firstLabel) => `ദയവായി നിങ്ങളുടെ വിവരങ്ങൾ നൽകുക. ആദ്യത്തേത്: ${firstLabel}. മൈക്രോഫോൺ അമർത്തുക അല്ലെങ്കിൽ ടൈപ്പ് ചെയ്യുക.`,
    nameCapturedPrompt: (label, name) => `${label}: ${name}. സ്ഥിരീകരിക്കുക അല്ലെങ്കിൽ ശരിയായ അക്ഷരവിന്യാസം തിരഞ്ഞെടുക്കുക.`,
    fieldSavedNextField: (label, val, nextLabel) => `${label}: ${val}. അടുത്തത്: ${nextLabel}. മൈക്രോഫോൺ അമർത്തുക അല്ലെങ്കിൽ ടൈപ്പ് ചെയ്യുക.`,
    fieldSavedAllDone: (label, val) => `${label}: ${val}. എല്ലാ വിവരങ്ങളും പൂരിപ്പിച്ചു. പരിശോധിക്കാൻ അപേക്ഷ പരിശോധിക്കുക അമർത്തുക.`,
    step3ReviewOutro: 'സമർപ്പിക്കാൻ അപേക്ഷ സമർപ്പിക്കുക അമർത്തുക.',
    btnDownloadTranscript: 'ട്രാൻസ്ക്രിപ്റ്റ് ഡൗൺലോഡ്',
    certSpecific: {
      'Income Certificate': ['വാർഷിക കുടുംബ വരുമാനം (₹)', 'രൂപയിൽ വാർഷിക വരുമാനം നൽകുക'],
      'Caste Certificate': ['ജാതി വിഭാഗം', 'ഉദാ. SC, ST, OBC അല്ലെങ്കിൽ General'],
      'Birth Certificate': ['ജനന സ്ഥലം', 'നഗരം, പട്ടണം അല്ലെങ്കിൽ ആശുപത്രി'],
      'Domicile Certificate': ['സംസ്ഥാനത്ത് താമസിച്ച വർഷങ്ങൾ', 'ഉദാ. 12'],
      'Life Certificate': ['പെൻഷൻ PPO നമ്പർ', 'PPO നമ്പർ നൽകുക'],
      'Residence Certificate': ['നിലവിലെ താമസ വിലാസം', 'വീട് നമ്പർ, തെരുവ്, നഗരം & പിൻ'],
      'Character Certificate': ['സർട്ടിഫിക്കറ്റിന്റെ ഉദ്ദേശം', 'ഉദാ. ജോലി, പാസ്‌പോർട്ട് അല്ലെങ്കിൽ വിദ്യാഭ്യാസം'],
      'Senior Citizen Card': ['ജനന തീയതി (DD/MM/YYYY)', 'ഉദാ. 14/08/1960'],
      'Disability Certificate': ['ഭിന്നശേഷി തരം / ശതമാനം', 'ഉദാ. കാഴ്ച വൈകല്യം, 40%'],
      'Ration Card Update': ['റേഷൻ കാർഡ് നമ്പർ / അംഗങ്ങൾ', 'ഉദാ. KA-123456, 4 അംഗങ്ങൾ']
    }
  }
};

function ui(key) {
  const locale = getLocale();
  return UI_I18N[locale]?.[key] ?? UI_I18N['en-IN'][key];
}

function getCertificateDisplayName(value) {
  const keyMap = {
    'Income Certificate': 'certIncomeTitle',
    'Caste Certificate': 'certCasteTitle',
    'Birth Certificate': 'certBirthTitle',
    'Domicile Certificate': 'certDomicileTitle',
    'Life Certificate': 'certLifeTitle',
    'Residence Certificate': 'certResidenceTitle',
    'Character Certificate': 'certCharacterTitle',
    'Senior Citizen Card': 'certSeniorTitle',
    'Disability Certificate': 'certDisabilityTitle',
    'Ration Card Update': 'certRationTitle'
  };
  const i18nKey = keyMap[value];
  return i18nKey ? ui(i18nKey) : value;
}

function applyUiTranslations(lang) {
  const safeLang = UI_I18N[lang] ? lang : 'en-IN';
  const dict = UI_I18N[safeLang];
  document.documentElement.lang = safeLang.split('-')[0];
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (typeof dict[key] === 'string') {
      el.textContent = dict[key];
    }
  });
  document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
    const key = el.getAttribute('data-i18n-placeholder');
    if (typeof dict[key] === 'string') {
      el.setAttribute('placeholder', dict[key]);
    }
  });
  document.querySelectorAll('[data-i18n-aria]').forEach((el) => {
    const key = el.getAttribute('data-i18n-aria');
    if (typeof dict[key] === 'string') {
      el.setAttribute('aria-label', dict[key]);
    }
  });
  const themeToggle = $('themeToggle');
  if (themeToggle) {
    const dark = document.documentElement.getAttribute('data-theme') === 'dark';
    themeToggle.setAttribute('aria-label', dark ? dict.themeToLight : dict.themeToDark);
  }
}

// Canonical spelling groups for common English, Indian, Muslim & Christian names
// (suggestions only — always lets the applicant keep or pick the exact spelling)
const NAME_SPELLING_GROUPS = [
  // English / International
  ['Harry', 'Hairy'], ['John', 'Jon'], ['Sean', 'Shawn'], ['Steven', 'Stephen'],
  ['Sarah', 'Sara'], ['Aaron', 'Aron'], ['Ashley', 'Ashlee'], ['Katherine', 'Catherine', 'Kathryn'],
  ['Christina', 'Cristina'], ['Michael', 'Micheal'], ['Eric', 'Erik'], ['Brian', 'Bryan'],
  ['Alan', 'Allan', 'Allen'], ['Mark', 'Marc'], ['Jeffrey', 'Geoffrey'], ['Claire', 'Clare'],
  ['Sophia', 'Sofia'], ['Maya', 'Mya'], ['Philip', 'Phillip'], ['Matthew', 'Mathew'],
  ['Joseph', 'Josef'], ['Thomas', 'Tomas'], ['David', 'Dawid'], ['Paul', 'Poul'],
  // Indian first names (North, South, East, West)
  ['Karthik', 'Kartik', 'Karthick'], ['Siddharth', 'Siddarth', 'Sidharth'],
  ['Swathi', 'Swati'], ['Geetha', 'Geeta'], ['Lakshmi', 'Laxmi'], ['Srinivas', 'Sreenivas'],
  ['Aishwarya', 'Aishwaria'], ['Shreya', 'Shriya'], ['Nikhil', 'Nikil', 'Nickhil'],
  ['Abhishek', 'Abishek'], ['Ananya', 'Anannya'], ['Deepak', 'Dipak'],
  ['Sunitha', 'Sunita'], ['Kavitha', 'Kavita'], ['Savitha', 'Savita'],
  ['Sujatha', 'Sujata'], ['Mamatha', 'Mamata'], ['Sangeetha', 'Sangeeta'],
  ['Meena', 'Mina'], ['Rekha', 'Reka'], ['Nandini', 'Nandhini'],
  ['Keerthi', 'Kirthi', 'Kirti'], ['Bharath', 'Bharat'], ['Chaitanya', 'Chetanya'],
  ['Shruti', 'Shruthi'], ['Harish', 'Hareesh'], ['Pooja', 'Puja'],
  ['Riya', 'Ria'], ['Diya', 'Dia'], ['Seema', 'Sima'], ['Reema', 'Rima'],
  ['Shobha', 'Shoba'], ['Padma', 'Padhma'], ['Radha', 'Rada'],
  ['Aditi', 'Adithi'], ['Anjali', 'Anjaly'], ['Nisha', 'Nisa'], ['Asha', 'Aasha'],
  ['Gaurav', 'Gourav'], ['Saurabh', 'Sourabh'], ['Akash', 'Aakash'],
  ['Pavan', 'Pawan'], ['Surya', 'Soorya'], ['Suraj', 'Sooraj'],
  ['Nitin', 'Nithin'], ['Jatin', 'Jathin'], ['Tanvi', 'Thanvi'],
  ['Janhvi', 'Janvi'], ['Kritika', 'Krithika'], ['Bhavna', 'Bhavana'],
  ['Ritu', 'Reetu'], ['Neetu', 'Nitu'], ['Jyoti', 'Jyothi'],
  ['Preeti', 'Priti'], ['Gautam', 'Goutham', 'Gowtham'], ['Ashwin', 'Aswin'],
  ['Akhil', 'Akil'], ['Vani', 'Vaani'], ['Veda', 'Vedha'],
  ['Vijay', 'Vijai'], ['Sanjay', 'Sanjai'], ['Ajay', 'Ajai'],
  ['Divya', 'Divyah'], ['Priya', 'Priyah'], ['Rohan', 'Rohon'],
  ['Prakash', 'Prakas'], ['Suresh', 'Sures'], ['Ramesh', 'Rames'],
  ['Mahesh', 'Mahes'], ['Ganesh', 'Ganes'], ['Dinesh', 'Dines'],
  ['Naresh', 'Nares'], ['Rajesh', 'Rajes'], ['Venkat', 'Venkhat'],
  // Muslim / Christian Indian names
  ['Mohammed', 'Muhammad', 'Mohammad'], ['Ahmed', 'Ahmad'], ['Hussain', 'Husain'],
  ['Shaikh', 'Sheikh'], ['Siddiqui', 'Siddiqi'], ['Fatima', 'Fathima'],
  ['Ayesha', 'Aisha'], ['Amina', 'Ameena'], ['Zoya', 'Zoia'], ['Zara', 'Zarah'],
  // Common Indian surnames
  ['Choudhary', 'Chowdhury', 'Chaudhary'], ['Agarwal', 'Aggarwal', 'Agrawal'],
  ['Iyer', 'Aiyer'], ['Pillai', 'Pillay'], ['Reddy', 'Reddi'],
  ['Shetty', 'Shetti'], ['Gowda', 'Gouda'], ['Chauhan', 'Chouhan'],
  ['Tiwari', 'Tewari'], ['Mishra', 'Misra'], ['Banerjee', 'Bannerjee'],
  ['Mukherjee', 'Mukerji'], ['Bhatt', 'Bhat'], ['Patil', 'Patel'],
  ['Kulkarni', 'Kulakarni'], ['Subramanian', 'Subramanyan'],
  // Common Indic-script spelling alternatives
  ['पांच', 'पाँच'], ['मोहम्मद', 'मुहम्मद'], ['सुनीता', 'सुनिता'], ['लक्ष्मी', 'लछमी'],
  ['गौतम', 'गौथम'], ['கார்த்திக்', 'கார்திக்'], ['ஸ்வாதி', 'சுவாதி'],
  ['രാഹുൽ', 'രാഹുല്'], ['ലക്ഷ്മി', 'ലഷ്മി'], ['శ్రీనివాస్', 'శ్రీనివాస']
];

const nameVariants = {};
for (const group of NAME_SPELLING_GROUPS) {
  for (const variant of group) {
    const key = variant.toLowerCase();
    if (!nameVariants[key]) nameVariants[key] = [];
    for (const alt of group) {
      if (!nameVariants[key].includes(alt)) nameVariants[key].push(alt);
    }
  }
}

let cachedVoices = [];
function refreshVoices() {
  if (!('speechSynthesis' in window)) return [];
  cachedVoices = window.speechSynthesis.getVoices() || [];
  return cachedVoices;
}
if ('speechSynthesis' in window) {
  refreshVoices();
  if (typeof window.speechSynthesis.addEventListener === 'function') {
    window.speechSynthesis.addEventListener('voiceschanged', refreshVoices);
  } else {
    window.speechSynthesis.onvoiceschanged = refreshVoices;
  }
}

function findBestVoice(lang) {
  const voices = cachedVoices.length ? cachedVoices : refreshVoices();
  if (!voices.length) return null;
  const target = String(lang || 'en-IN').toLowerCase();
  const prefix = target.split('-')[0];

  const rankVoice = (v) => {
    const name = (v.name || '').toLowerCase();
    let score = 0;
    if (name.includes('natural')) score += 3;
    if (name.includes('google')) score += 2;
    if (name.includes('microsoft')) score += 1;
    return score;
  };

  const exact = voices.filter((v) => (v.lang || '').toLowerCase() === target).sort((a, b) => rankVoice(b) - rankVoice(a));
  if (exact.length) return exact[0];

  const byPrefix = voices.filter((v) => (v.lang || '').toLowerCase().startsWith(`${prefix}-`) || (v.lang || '').toLowerCase() === prefix)
    .sort((a, b) => rankVoice(b) - rankVoice(a));
  if (byPrefix.length) return byPrefix[0];

  return null;
}

function isIndicText(text) {
  return /[\u0900-\u0DFF]/.test(String(text || ''));
}

function formatNameCase(text) {
  const cleaned = String(text || '').trim().replace(/\s+/g, ' ').replace(/[.!?,;:]+$/g, '');
  if (!cleaned || isIndicText(cleaned)) return cleaned;
  return cleaned.split(' ').map((word) => {
    if (/^[a-z]\.?$/i.test(word)) return `${word[0].toUpperCase()}.`;
    return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
  }).join(' ');
}

function phoneticKey(text) {
  const s = String(text || '').toLowerCase().replace(/[^a-z\u0900-\u0DFF]/g, '');
  if (!s) return '';
  if (isIndicText(s)) return s;
  return s
    .replace(/ph/g, 'f')
    .replace(/bh/g, 'b')
    .replace(/dh/g, 'd')
    .replace(/th/g, 't')
    .replace(/gh/g, 'g')
    .replace(/kh/g, 'k')
    .replace(/sh/g, 's')
    .replace(/ck/g, 'k')
    .replace(/w/g, 'v')
    .replace(/z/g, 's')
    .replace(/y/g, 'i')
    .replace(/ee/g, 'i')
    .replace(/oo/g, 'u')
    .replace(/aa/g, 'a')
    .replace(/ai/g, 'a')
    .replace(/ou/g, 'u')
    .replace(/ow/g, 'u')
    .replace(/c(?=[ei])/g, 's')
    .replace(/c/g, 'k')
    .replace(/(.)\1+/g, '$1');
}

function levenshtein(a, b) {
  const s1 = String(a || '').toLowerCase();
  const s2 = String(b || '').toLowerCase();
  if (s1 === s2) return 0;
  if (!s1.length) return s2.length;
  if (!s2.length) return s1.length;
  const row = Array.from({ length: s2.length + 1 }, (_, i) => i);
  for (let i = 1; i <= s1.length; i++) {
    let prev = i - 1;
    row[0] = i;
    for (let j = 1; j <= s2.length; j++) {
      const temp = row[j];
      const cost = s1[i - 1] === s2[j - 1] ? 0 : 1;
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + cost);
      prev = temp;
    }
  }
  return row[s2.length];
}

// Precompute phonetic index for fuzzy matching when exact lookup misses
const PHONETIC_NAME_INDEX = {};
for (const group of NAME_SPELLING_GROUPS) {
  for (const variant of group) {
    const pk = phoneticKey(variant);
    if (!pk) continue;
    if (!PHONETIC_NAME_INDEX[pk]) PHONETIC_NAME_INDEX[pk] = [];
    for (const alt of group) {
      if (!PHONETIC_NAME_INDEX[pk].includes(alt)) PHONETIC_NAME_INDEX[pk].push(alt);
    }
  }
}

function getWordSpellingCandidates(word) {
  const cleaned = String(word || '').trim().replace(/[.!?,;:]+$/g, '');
  if (!cleaned) return [];
  const lower = cleaned.toLowerCase();
  const exactGroup = nameVariants[lower] || [];
  if (exactGroup.length) return exactGroup;
  const pk = phoneticKey(cleaned);
  return PHONETIC_NAME_INDEX[pk] || [];
}

function rankNameSpellingOptions(baseRaw, alternatives = [], maxOthers = 5) {
  const base = formatNameCase(baseRaw);
  const baseLower = base.toLowerCase();
  const basePhon = phoneticKey(base);
  const scores = new Map(); // lower -> { name, score }

  const register = (rawName, bonusScore) => {
    const formatted = formatNameCase(rawName);
    if (!formatted) return;
    const key = formatted.toLowerCase();
    if (key === baseLower) return;

    const maxLen = Math.max(baseLower.length, key.length, 1);
    const editSim = 1 - levenshtein(baseLower, key) / maxLen;
    const phonMatch = basePhon && phoneticKey(formatted) === basePhon ? 0.35 : 0;

    // Filter out clearly unrelated browser STT noise (unless exact dictionary variant or phonetic match)
    if (editSim < 0.65 && !phonMatch && bonusScore < 0.9) return;

    const total = bonusScore + editSim * 0.6 + phonMatch;
    const prev = scores.get(key);
    if (!prev || total > prev.score) {
      scores.set(key, { name: formatted, score: total });
    }
  };

  // 1. Direct full-phrase spelling group match
  (nameVariants[baseLower] || []).forEach((v) => register(v, 1.0));

  // 2. Word-by-word spelling alternatives for multi-word names (e.g. "karthik reddy")
  const words = base.split(' ').filter(Boolean);
  if (words.length > 0 && words.length <= 4) {
    words.forEach((word, idx) => {
      const alts = getWordSpellingCandidates(word);
      alts.forEach((alt) => {
        if (alt.toLowerCase() === word.toLowerCase()) return;
        const copy = words.slice();
        copy[idx] = alt;
        register(copy.join(' '), 0.95);
      });
    });
  }

  // 3. Phonetic index match for whole name
  if (basePhon && PHONETIC_NAME_INDEX[basePhon]) {
    PHONETIC_NAME_INDEX[basePhon].forEach((v) => register(v, 0.9));
  }

  // 4. Browser STT recognition alternatives weighted by confidence
  (Array.isArray(alternatives) ? alternatives : []).forEach((alt) => {
    if (!alt || !alt.text) return;
    const conf = typeof alt.confidence === 'number' ? alt.confidence : 0;
    register(alt.text, 0.3 + conf * 0.5);
  });

  return {
    base,
    others: Array.from(scores.values())
      .sort((a, b) => b.score - a.score)
      .slice(0, maxOthers)
      .map((entry) => entry.name)
  };
}

let currentUser = null;
let idToken = null;
let recognition = null;
let lastRecognitionAlternatives = [];
let lastCertificateType = null;
let isSpeaking = false;
let lastSpeechEndAt = 0;
let speakTimer = null;
let stepPromptTimer = null;

// Native Indic digits -> ASCII 0-9 (Hindi, Malayalam, Tamil, Telugu, Kannada)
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
  twelve: 12, fifteen: 15, twenty: 20, 'twenty-five': 25, thirty: 30, forty: 40, fifty: 50,
  sixty: 60, seventy: 70, eighty: 80, ninety: 90,
  'एक': 1, 'दो': 2, 'तीन': 3, 'चार': 4, 'पांच': 5, 'पाँच': 5, 'छह': 6, 'सात': 7, 'आठ': 8, 'नौ': 9, 'दस': 10,
  'डेढ़': 1.5, 'ढाई': 2.5, 'बारह': 12, 'पंद्रह': 15, 'बीस': 20, 'पच्चीस': 25, 'पचास': 50,
  ek: 1, do: 2, teen: 3, char: 4, paanch: 5, das: 10, dedh: 1.5, dhai: 2.5, pachaas: 50,
  'ഒരു': 1, 'ഒന്ന്': 1, 'രണ്ട്': 2, 'മൂന്ന്': 3, 'നാല്': 4, 'അഞ്ച്': 5, 'ആറ്': 6, 'ഏഴ്': 7, 'എട്ട്': 8, 'പത്ത്': 10, 'ഒന്നര': 1.5, 'രണ്ടര': 2.5, 'അമ്പതിനായിരം': 50000,
  oru: 1, randu: 2, moonnu: 3, naalu: 4, anchu: 5, pathu: 10,
  'ஒரு': 1, 'ஒன்று': 1, 'இரண்டு': 2, 'ரெண்டு': 2, 'மூன்று': 3, 'நான்கு': 4, 'ஐந்து': 5, 'ஆறு': 6, 'ஏழு': 7, 'எட்டு': 8, 'பத்து': 10, 'ஒன்றரை': 1.5, 'இரண்டரை': 2.5, 'ஐம்பதாயிரம்': 50000,
  ondru: 1, irandu: 2, rendu: 2, moondru: 3, aindhu: 5, paththu: 10,
  'ఒక': 1, 'ఒకటి': 1, 'రెండు': 2, 'మూడు': 3, 'నాలుగు': 4, 'ఐదు': 5, 'ఆరు': 6, 'ఏడు': 7, 'ఎనిమిది': 8, 'పది': 10, 'యాభై': 50,
  oka: 1, moodu: 3, naalugu: 4, aidu: 5, padi: 10
};

const AMOUNT_SCALES = {
  hundred: 100, thousand: 1000, k: 1000, lakh: 100000, lakhs: 100000, lac: 100000, crore: 10000000, crores: 10000000,
  'सौ': 100, 'हजार': 1000, 'हज़ार': 1000, 'लाख': 100000, 'करोड़': 10000000, hazaar: 1000,
  'ആയിരം': 1000, 'ലക്ഷം': 100000, 'കോടി': 10000000, laksham: 100000,
  'ஆயிரம்': 1000, 'லட்சம்': 100000, 'கோடி': 10000000, latcham: 100000,
  'వేలు': 1000, 'లక్ష': 100000, 'లక్షలు': 100000, 'కోటి': 10000000, laksha: 100000, lakshalu: 100000
};

function toAsciiDigits(text) {
  return String(text || '').replace(/[०-९൦-൯௦-௯౦-౯೦-೯]/g, (ch) => INDIC_DIGIT_MAP[ch] || ch);
}

function normalizeSpokenPhone(text) {
  const ascii = toAsciiDigits(text).toLowerCase().replace(/[,.!?;:()]/g, ' ');
  const tokens = ascii.split(/\s+/).filter(Boolean);
  let out = '';
  for (const tok of tokens) {
    if (tok === '+91') continue;
    const stripped = tok.replace(/-/g, '');
    if (/^\d+$/.test(stripped)) {
      out += stripped;
    } else if (SPOKEN_DIGIT_MAP[tok] !== undefined) {
      out += SPOKEN_DIGIT_MAP[tok];
    }
  }
  const digits = out || ascii.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) return digits.slice(2, 12);
  return digits.slice(0, 10);
}

function normalizeSpokenAmount(text) {
  const ascii = toAsciiDigits(text).trim();
  const noComma = ascii.replace(/(?<=\d),(?=\d)/g, '');
  const numericOnly = noComma.replace(/[₹\s]|rs\.?|inr|rupees?|रुपये|रुपए|രൂപ|ரூபாய்|రూపాయలు/gi, '');
  if (/^\d+(\.\d{1,2})?$/.test(numericOnly)) return String(Math.round(Number(numericOnly)));

  const tokens = noComma.toLowerCase()
    .replace(/(?<!\d)\.(?!\d)/g, ' ')
    .replace(/[₹,!?;:()]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
  let total = 0;
  let current = 0;
  let matched = false;
  for (const tok of tokens) {
    if (/^\d+(\.\d+)?$/.test(tok)) {
      current += Number(tok);
      matched = true;
    } else if (AMOUNT_CARDINALS[tok] !== undefined) {
      const val = AMOUNT_CARDINALS[tok];
      if (val >= 1000) total += val;
      else current += val;
      matched = true;
    } else if (AMOUNT_SCALES[tok] !== undefined) {
      total += (current || 1) * AMOUNT_SCALES[tok];
      current = 0;
      matched = true;
    }
  }
  total += current;
  return matched && total > 0 ? String(Math.round(total)) : ascii.replace(/[.!?,]+$/g, '');
}

function normalizeVoiceFieldValue(fieldId, raw) {
  const cleaned = String(raw || '').trim();
  if (!cleaned) return '';
  if (fieldId === 'phone') return normalizeSpokenPhone(cleaned);
  if (fieldId === 'specific') {
    const selected = document.querySelector('input[name="certificate"]:checked')?.value;
    if (selected === 'Income Certificate') return normalizeSpokenAmount(cleaned);
    return toAsciiDigits(cleaned).replace(/[.!?,]+$/g, '');
  }
  if (fieldId === 'fullName' || fieldId === 'fatherName') {
    return cleaned.replace(/[.!?,;:]+$/g, '').trim();
  }
  return cleaned;
}


// ---------------------------------------------------------
// Firebase initialization (only if Firebase scripts/config exist)
// ---------------------------------------------------------
if (window.firebase && typeof firebaseConfig !== 'undefined') {
  try {
    if (!firebase.apps || !firebase.apps.length) firebase.initializeApp(firebaseConfig);
  } catch (error) {
    console.warn('Firebase initialization:', error.message);
  }
}


// ---------------------------------------------------------
// Status helpers
// ---------------------------------------------------------
function setStatus(message, kind = '') {
  const box = $('statusBox');
  if (!box) return;
  box.textContent = message;
  box.className = `status-line ${kind}`.trim();
}


// ---------------------------------------------------------
// API helper
// ---------------------------------------------------------
async function apiFetch(route, options = {}) {
  if (currentUser && typeof currentUser.getIdToken === 'function') {
    idToken = await currentUser.getIdToken();
  }
  if (!idToken) throw new Error('Please sign in with Google first.');

  const response = await fetch(`${API_URL}${route}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`,
      ...(options.headers || {})
    }
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload.message || `Request failed (${response.status})`);
  return payload;
}


// ---------------------------------------------------------
// Google authentication
// ---------------------------------------------------------
const loginButton = $('loginBtn');
const logoutButton = $('logoutBtn');


if (loginButton) {
  loginButton.addEventListener('click', async () => {
    if (!window.firebase) {
      setStatus('Google sign-in is not configured. Check Firebase scripts and firebaseConfig.', 'error');
      return;
    }
    try {
      const provider = new firebase.auth.GoogleAuthProvider();
      provider.addScope('email');
      await firebase.auth().signInWithPopup(provider);
    } catch (error) {
      setStatus(`Sign-in failed: ${error.message}`, 'error');
    }
  });
}


if (logoutButton) {
  logoutButton.addEventListener('click', async () => {
    try {
      if (window.firebase && firebase.auth) {
        await firebase.auth().signOut();
      }
    } catch (_) {}
    try {
      localStorage.removeItem('sahayak-profile');
    } catch (_) {}
    window.location.href = window.location.protocol === 'file:' ? 'index.html' : '/';
  });
}


if (window.firebase && firebase.auth) {
  firebase.auth().onAuthStateChanged(async (user) => {
    currentUser = user;
    if (user) {
      try {
        idToken = await user.getIdToken();
      } catch (error) {
        idToken = null;
        setStatus('Could not refresh your sign-in session. Please sign in again.', 'error');
        return;
      }

      loginButton?.classList.add('hidden');
      logoutButton?.classList.remove('hidden');
      $('signedInBadge')?.classList.remove('hidden');
      if ($('signedInBadge')) $('signedInBadge').textContent = `● ${user.displayName || user.email || 'Signed in'}`;
      setStatus(ui('statusSignedIn')(user.email));

      try {
        await apiFetch('/api/users/sync', {
          method: 'POST',
          body: JSON.stringify({
            preferredLanguage: getLocale(),
            accessibilityMode: getAccessibilityMode()
          })
        });
      } catch (error) {
        console.warn('Profile sync unavailable:', error.message);
      }
    } else {
      idToken = null;
      loginButton?.classList.remove('hidden');
      // Keep Sign out button visible so user can always return to login page
      logoutButton?.classList.remove('hidden');
      $('signedInBadge')?.classList.add('hidden');
      setStatus(ui('statusDefault'));
    }
  });
}


// ---------------------------------------------------------
// Text-to-speech (Browser voice + automatic server MP3 fallback for all 6 languages)
// ---------------------------------------------------------
let activeAudio = null;
let audioQueueToken = 0;

function splitTtsChunks(text, maxLen = 180) {
  const clean = String(text || '').trim();
  if (!clean) return [];
  if (clean.length <= maxLen) return [clean];
  const parts = clean.split(/(?<=[।.!?])\s+/).filter(Boolean);
  const chunks = [];
  let buf = '';
  for (const part of parts) {
    if ((buf + ' ' + part).trim().length <= maxLen) {
      buf = (buf + ' ' + part).trim();
    } else {
      if (buf) chunks.push(buf);
      if (part.length <= maxLen) {
        buf = part;
      } else {
        for (let i = 0; i < part.length; i += maxLen) {
          chunks.push(part.slice(i, i + maxLen));
        }
        buf = '';
      }
    }
  }
  if (buf) chunks.push(buf);
  return chunks;
}

function stopSpeaking() {
  audioQueueToken++;
  if (speakTimer) {
    window.clearTimeout(speakTimer);
    speakTimer = null;
  }
  if (stepPromptTimer) {
    window.clearTimeout(stepPromptTimer);
    stepPromptTimer = null;
  }
  if (activeAudio) {
    try {
      activeAudio.pause();
      activeAudio.src = '';
    } catch (_) {}
    activeAudio = null;
    lastSpeechEndAt = Date.now();
  }
  const wasActive = isSpeaking || (window.speechSynthesis && (window.speechSynthesis.speaking || window.speechSynthesis.pending));
  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
  if (wasActive) lastSpeechEndAt = Date.now();
  isSpeaking = false;
}

function playServerTtsSequence(chunks, lang, rate = 0.92, callbacks = {}) {
  const token = audioQueueToken;
  const playAt = (idx) => {
    if (token !== audioQueueToken) return;
    if (idx >= chunks.length) {
      activeAudio = null;
      isSpeaking = false;
      lastSpeechEndAt = Date.now();
      if (typeof callbacks.onComplete === 'function') callbacks.onComplete();
      return;
    }
    const url = `${API_URL}/api/tts?lang=${encodeURIComponent(lang)}&text=${encodeURIComponent(chunks[idx])}`;
    const audio = new Audio(url);
    audio.playbackRate = Math.min(1.15, Math.max(0.8, rate));
    activeAudio = audio;
    isSpeaking = true;
    audio.onended = () => playAt(idx + 1);
    audio.onerror = () => playAt(idx + 1);
    audio.play().catch((err) => {
      if (token !== audioQueueToken) return;
      activeAudio = null;
      isSpeaking = false;
      lastSpeechEndAt = Date.now();
      if (err?.name === 'NotAllowedError' && typeof callbacks.onBlocked === 'function') {
        callbacks.onBlocked();
      } else if (typeof callbacks.onComplete === 'function') {
        callbacks.onComplete();
      }
    });
  };
  playAt(0);
}

function speak(text, lang = getLocale(), options = {}) {
  if (recognition && !options.allowDuringRecognition) return;
  const cleanText = String(text || '').trim();
  if (!cleanText) return;

  const wasActive = isSpeaking || Boolean(activeAudio) || Boolean(window.speechSynthesis && (window.speechSynthesis.speaking || window.speechSynthesis.pending));
  stopSpeaking();

  const voice = ('speechSynthesis' in window) ? findBestVoice(lang) : null;
  const rate = options.rate || 0.88;

  // If no matching OS/browser voice exists for this language (common for Indic languages on Windows),
  // use real MP3 audio from /api/tts so it actually speaks in the selected language!
  if (!voice) {
    playServerTtsSequence(splitTtsChunks(cleanText), lang, rate >= 0.88 ? 0.96 : 0.88);
    return;
  }

  const startUtterance = () => {
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.voice = voice;
    utterance.lang = voice.lang;
    utterance.rate = rate;
    utterance.pitch = 1;
    utterance.onstart = () => {
      isSpeaking = true;
    };
    utterance.onend = () => {
      isSpeaking = false;
      lastSpeechEndAt = Date.now();
    };
    utterance.onerror = () => {
      isSpeaking = false;
      lastSpeechEndAt = Date.now();
      playServerTtsSequence(splitTtsChunks(cleanText), lang, rate >= 0.88 ? 0.96 : 0.88);
    };
    window.speechSynthesis.speak(utterance);
  };

  if (wasActive) {
    speakTimer = window.setTimeout(() => {
      speakTimer = null;
      startUtterance();
    }, 100);
  } else {
    startUtterance();
  }
}


function speakSequence(items, lang = getLocale(), options = {}) {
  if (recognition) return;
  const cleanedItems = (Array.isArray(items) ? items : []).map((x) => String(x || '').trim()).filter(Boolean);
  if (!cleanedItems.length) return;

  const wasActive = isSpeaking || Boolean(activeAudio) || Boolean(window.speechSynthesis && (window.speechSynthesis.speaking || window.speechSynthesis.pending));
  stopSpeaking();
  const seqToken = audioQueueToken;
  const rate = options.rate || 0.86;
  const callbacks = {
    onComplete: options.onComplete,
    onBlocked: options.onBlocked
  };

  const voice = ('speechSynthesis' in window) ? findBestVoice(lang) : null;
  if (!voice) {
    const chunks = [];
    cleanedItems.forEach((item) => chunks.push(...splitTtsChunks(item)));
    playServerTtsSequence(chunks, lang, rate >= 0.88 ? 0.94 : 0.90, callbacks);
    return;
  }

  const startAll = () => {
    if (seqToken !== audioQueueToken) return;
    let finishedCount = 0;
    let hadError = false;
    const total = cleanedItems.length;
    const handleItemDone = () => {
      if (seqToken !== audioQueueToken) return;
      finishedCount++;
      if (finishedCount >= total) {
        isSpeaking = false;
        lastSpeechEndAt = Date.now();
        if (typeof callbacks.onComplete === 'function') callbacks.onComplete();
      }
    };

    cleanedItems.forEach((item, index) => {
      const utterance = new SpeechSynthesisUtterance(item);
      utterance.voice = voice;
      utterance.lang = voice.lang;
      utterance.rate = rate;
      if (index === 0) utterance.onstart = () => { isSpeaking = true; };
      utterance.onend = handleItemDone;
      utterance.onerror = () => {
        if (seqToken !== audioQueueToken || hadError) return;
        hadError = true;
        isSpeaking = false;
        lastSpeechEndAt = Date.now();
        // Fall back to server MP3 TTS for remaining items if native voice fails
        const remainingChunks = [];
        cleanedItems.slice(index).forEach((rem) => remainingChunks.push(...splitTtsChunks(rem)));
        playServerTtsSequence(remainingChunks, lang, 0.92, callbacks);
      };
      window.speechSynthesis.speak(utterance);
    });
  };

  if (wasActive) {
    speakTimer = window.setTimeout(() => {
      speakTimer = null;
      startAll();
    }, 100);
  } else {
    startAll();
  }
}


// ---------------------------------------------------------
// Certificate page full announcement + Repeat options (all 6 languages)
// ---------------------------------------------------------
const CERTIFICATE_META = [
  ['Income Certificate', 'certIncomeTitle', 'certIncomeDesc'],
  ['Caste Certificate', 'certCasteTitle', 'certCasteDesc'],
  ['Birth Certificate', 'certBirthTitle', 'certBirthDesc'],
  ['Domicile Certificate', 'certDomicileTitle', 'certDomicileDesc'],
  ['Life Certificate', 'certLifeTitle', 'certLifeDesc'],
  ['Residence Certificate', 'certResidenceTitle', 'certResidenceDesc'],
  ['Character Certificate', 'certCharacterTitle', 'certCharacterDesc'],
  ['Senior Citizen Card', 'certSeniorTitle', 'certSeniorDesc'],
  ['Disability Certificate', 'certDisabilityTitle', 'certDisabilityDesc'],
  ['Ration Card Update', 'certRationTitle', 'certRationDesc']
];

function buildCertificateAnnouncementItems() {
  const formatOpt = ui('certAnnounceOption');
  const items = [
    `${ui('step1Kicker')}. ${ui('step1Heading')} ${ui('step1Desc')}`
  ];
  CERTIFICATE_META.forEach(([, titleKey, descKey], idx) => {
    items.push(formatOpt(idx + 1, ui(titleKey), ui(descKey)));
  });
  items.push(ui('certAnnounceOutro'));
  return items;
}

function setCertAudioUiState(state) {
  const announceBtn = $('announceCertBtn');
  const stopBtn = $('stopCertAudioBtn');
  const repeatWrap = $('repeatOptionsWrap');
  if (state === 'speaking') {
    announceBtn?.classList.add('speaking');
    stopBtn?.classList.remove('hidden');
    repeatWrap?.classList.add('hidden');
  } else if (state === 'done' || state === 'stopped') {
    announceBtn?.classList.remove('speaking');
    stopBtn?.classList.add('hidden');
    repeatWrap?.classList.remove('hidden');
  } else {
    announceBtn?.classList.remove('speaking');
    stopBtn?.classList.add('hidden');
  }
}

// ---------------------------------------------------------
// Voice certificate selector (numbers 1-10, names, commands in 6 languages)
// ---------------------------------------------------------
const CERT_VOICE_TARGET = '__certificate__';

const CERT_OPTION_NUMBER_WORDS = [
  ['1', 'one', 'first', '1st', 'ek', 'एक', 'पहला', 'पहली', 'ondu', 'ಒಂದು', 'ಮೊದಲ', 'ondru', 'onnu', 'ஒன்று', 'ஒன்னு', 'முதல்', 'okati', 'ఒకటి', 'మొదటి', 'ഒന്ന്', 'ഒന്നാം'],
  ['2', 'two', 'second', '2nd', 'do', 'दो', 'दूसरा', 'दूसरी', 'eradu', 'ಎರಡು', 'ಎರಡನೇ', 'irandu', 'rendu', 'இரண்டு', 'ரெண்டு', 'இரண்டாவது', 'రెండు', 'రెండవ', 'randu', 'രണ്ട്', 'രണ്ടാം'],
  ['3', 'three', 'third', '3rd', 'teen', 'तीन', 'तीसरा', 'तीसरी', 'mooru', 'ಮೂರು', 'ಮೂರನೇ', 'moondru', 'moonu', 'மூன்று', 'மூணு', 'மூன்றாவது', 'moodu', 'మూడు', 'మూడవ', 'moonnu', 'മൂന്ന്', 'മൂന്നാം'],
  ['4', 'four', 'fourth', '4th', 'char', 'chaar', 'चार', 'चौथा', 'चौथी', 'naalku', 'ನಾಲ್ಕು', 'ನಾಲ್ಕನೇ', 'naanku', 'naalu', 'நான்கு', 'நாலு', 'நான்காவது', 'naalugu', 'నాలుగు', 'నాలుగవ', 'നാല്', 'നാലാം'],
  ['5', 'five', 'fifth', '5th', 'paanch', 'panch', 'पांच', 'पाँच', 'पांचवां', 'पाँचवाँ', 'aidu', 'ಐದು', 'ಐದನೇ', 'aindhu', 'anju', 'ஐந்து', 'அஞ்சு', 'ஐந்தாவது', 'ఐదు', 'ఐదవ', 'anchu', 'അഞ്ച്', 'അഞ്ചാം'],
  ['6', 'six', 'sixth', '6th', 'chhe', 'che', 'छह', 'छः', 'छठा', 'aaru', 'ಆರು', 'ಆರನೇ', 'ஆறு', 'ஆறாவது', 'ఆరు', 'ఆరవ', 'ആറ്', 'ആറാം'],
  ['7', 'seven', 'seventh', '7th', 'saat', 'सात', 'सातवां', 'सातवाँ', 'elu', 'ಏಳು', 'ಏಳನೇ', 'ezhu', 'ஏழு', 'ஏழாவது', 'edu', 'ఏడు', 'ఏడవ', 'ഏഴ്', 'ഏഴാം'],
  ['8', 'eight', 'eighth', '8th', 'aath', 'आठ', 'आठवां', 'आठवाँ', 'entu', 'ಎಂಟು', 'ಎಂಟನೇ', 'ettu', 'எட்டு', 'எட்டாவது', 'enimidi', 'ఎనిమిది', 'ఎనిమిదవ', 'എട്ട്', 'എട്ടാം'],
  ['9', 'nine', 'ninth', '9th', 'nau', 'नौ', 'नौवां', 'नौवाँ', 'ombattu', 'ಒಂಬತ್ತು', 'ಒಂಬತ್ತನೇ', 'onbadhu', 'ஒன்பது', 'ஒன்பதாவது', 'tommidi', 'తొమ్మిది', 'తొమ్మిదవ', 'ombathu', 'ഒമ്പത്', 'ഒൻപത്', 'ഒമ്പതാം'],
  ['10', 'ten', 'tenth', '10th', 'das', 'दस', 'दसवां', 'दसवाँ', 'hattu', 'ಹತ್ತು', 'ಹತ್ತನೇ', 'paththu', 'pathu', 'பத்து', 'பத்தாவது', 'padi', 'పది', 'పదవ', 'പത്ത്', 'പത്താം']
];

// Ordered carefully so specific phrases (e.g. Domicile / "मूल निवास") match before generic ones (Residence / "निवास")
const CERT_KEYWORD_RULES = [
  { idx: 3, keys: ['domicile', 'मूल निवास', 'ಡೊಮಿಸೈಲ್', 'ವಾಸಸ್ಥಳ', 'டொமிசைல்', 'இருப்பிட', 'డొమిసైల్', 'స్థానికత', 'ഡൊമിസൈൽ'] },
  { idx: 0, keys: ['income', 'salary', 'aay', 'aaday', 'आय', 'आदाय', 'ಆದಾಯ', 'வருமான', 'ఆదాయ', 'വരുമാന'] },
  { idx: 1, keys: ['caste', 'community', 'category', 'jaati', 'jati', 'जाति', 'ಜಾತಿ', 'சாதி', 'కుల', 'ജാതി'] },
  { idx: 2, keys: ['birth', 'born', 'janam', 'janma', 'जन्म', 'ಜನನ', 'பிறப்பு', 'జనన', 'ജനന'] },
  { idx: 4, keys: ['life', 'pension', 'jeevan', 'jivan', 'जीवन', 'पेंशन', 'ಜೀವನ', 'ಪಿಂಚಣಿ', 'வாழ்நாள்', 'ஓய்வூதிய', 'జీవన', 'పెన్షన్', 'ലൈഫ്', 'പെൻഷൻ'] },
  { idx: 5, keys: ['residence', 'residential', 'address', 'niwas', 'nivas', 'निवास', 'पता', 'ನಿವಾಸ', 'ವಿಳಾಸ', 'வசிப்பிட', 'முகவரி', 'నివాస', 'చిరునామా', 'റെസിഡൻസ്', 'വിലാസം'] },
  { idx: 6, keys: ['character', 'conduct', 'charitra', 'चरित्र', 'आचरण', 'ನಡತೆ', 'ನಡವಳಿಕೆ', 'நன்னடத்தை', 'நடத்தை', 'నడవడిక', 'స్వഭാവ', 'സ്വഭാവം'] },
  { idx: 7, keys: ['senior', 'citizen', 'elderly', 'varishth', 'वरिष्ठ', 'नागरिक', 'ಹಿರಿಯ', 'ನಾಗರಿಕ', 'மூத்த', 'குடிமக்கள்', 'సీనియర్', 'సిటిజన్', 'സീനിയർ', 'സിറ്റിസൺ'] },
  { idx: 8, keys: ['disability', 'disabled', 'handicap', 'udid', 'divyang', 'दिव्यांग', 'विकलांग', 'ಅಂಗವೈಕಲ್ಯ', 'மாற்றுத்திறன்', 'மாற்றுத்திறனாளி', 'వైకల్య', 'ഭിന്നശേഷി'] },
  { idx: 9, keys: ['ration', 'household', 'food card', 'राशन', 'ಪಡಿತರ', 'ரேஷன்', 'రేషన్', 'റേഷൻ'] }
];

const CERT_CMD_REPEAT = ['repeat', 'again', 'say again', 'dohra', 'दोहरा', 'फिर से', 'ಮತ್ತೆ', 'ಪುನರಾವರ್ತ', 'மீண்டும்', 'మళ్లీ', 'ആവർത്തി', 'വീണ്ടും'];
const CERT_CMD_CONTINUE = ['continue', 'next', 'proceed', 'go ahead', 'aage', 'आगे', 'ಮುಂದೆ', 'ಮುಂದುವರ', 'தொடர்', 'கொண்டு செல்', 'కొనసాగ', 'తదుపరి', 'തുടര', 'അടുത്ത'];

function matchSpokenCertificatePhrase(rawText) {
  const normalized = toAsciiDigits(String(rawText || '').trim()).toLowerCase().replace(/[.!?,;:]+/g, ' ').replace(/\s+/g, ' ').trim();
  if (!normalized) return null;

  if (CERT_CMD_REPEAT.some((k) => normalized.includes(k))) return { action: 'repeat' };
  if (CERT_CMD_CONTINUE.some((k) => normalized.includes(k))) return { action: 'continue' };

  // 1. Check keyword matches (most reliable when user speaks certificate name)
  for (const rule of CERT_KEYWORD_RULES) {
    if (rule.keys.some((k) => normalized.includes(k.toLowerCase()))) {
      return { action: 'select', index: rule.idx };
    }
  }

  // 2. Check localized translated titles directly (handles exact phrasing in any of the 6 languages)
  for (let i = 0; i < CERTIFICATE_META.length; i++) {
    const titleText = String(ui(CERTIFICATE_META[i][1]) || '').toLowerCase().trim();
    if (titleText && normalized.includes(titleText)) {
      return { action: 'select', index: i };
    }
  }

  // 3. Check explicit digit 1-10 (exact match or with option/number prefix)
  const digitMatch = normalized.match(/\b(10|[1-9])\b/);
  if (digitMatch) {
    const n = Number(digitMatch[1]);
    if (n >= 1 && n <= CERTIFICATE_META.length) return { action: 'select', index: n - 1 };
  }

  // 4. Check spoken number words / ordinals (check 10 before 1 to prevent partial overlap)
  const tokens = normalized.split(' ').filter(Boolean);
  for (let i = CERT_OPTION_NUMBER_WORDS.length - 1; i >= 0; i--) {
    const words = CERT_OPTION_NUMBER_WORDS[i];
    if (words.some((w) => tokens.includes(w) || (w.length >= 3 && normalized.includes(w)))) {
      return { action: 'select', index: i };
    }
  }

  return null;
}

function handleSpokenCertificateChoice(rawText, alternatives = []) {
  const candidates = [rawText, ...(Array.isArray(alternatives) ? alternatives.map((a) => a?.text) : [])].filter(Boolean);
  let match = null;
  for (const cand of candidates) {
    match = matchSpokenCertificatePhrase(cand);
    if (match) break;
  }

  if (!match) {
    const msg = ui('statusCertVoiceNoMatch')(String(rawText || '').trim());
    setStatus(msg, 'error');
    if (document.body.classList.contains('mode-blind')) {
      speak(msg, getLocale(), { rate: 0.90 });
    }
    return;
  }

  if (match.action === 'repeat') {
    announceCertificatePage({ focusRepeat: true });
    return;
  }

  if (match.action === 'continue') {
    setStatus(ui('statusCertVoiceContinuing'), 'success');
    updateSpecificField();
    showStep(1);
    return;
  }

  const meta = CERTIFICATE_META[match.index];
  if (!meta) return;
  const [certValue, titleKey] = meta;
  const radio = document.querySelector(`input[name="certificate"][value="${certValue}"]`);
  if (!radio) return;

  radio.checked = true;
  updateSpecificField();

  const card = radio.closest('.service-option');
  if (card) {
    document.querySelectorAll('.service-option.voice-selected').forEach((el) => el.classList.remove('voice-selected'));
    void card.offsetWidth;
    card.classList.add('voice-selected');
    card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
  radio.focus();

  const title = ui(titleKey);
  const confirmMsg = ui('statusCertVoiceSelected')(match.index + 1, title);
  setStatus(confirmMsg, 'success');
  speak(confirmMsg, getLocale(), { rate: 0.90 });
}

function stopActiveVoiceCapture() {
  if (recognition) {
    try { recognition.abort(); } catch (_) {}
    recognition = null;
  }
  if (activeWavSession) {
    finishWavSession(activeWavSession, true);
  }
  document.querySelectorAll('.voice-button.recording, [data-voice-cert].recording').forEach((el) => {
    el.classList.remove('recording');
  });
}

function announceCertificatePage(options = {}) {
  stopActiveVoiceCapture();
  const lang = getLocale();
  const items = buildCertificateAnnouncementItems();
  setCertAudioUiState('speaking');
  setStatus(ui('statusAnnouncingCerts'), 'listening');
  speakSequence(items, lang, {
    rate: 0.88,
    onComplete: () => {
      setCertAudioUiState('done');
      setStatus(ui('statusAnnounceDone'), 'success');
      if (document.body.classList.contains('mode-blind') || options.focusRepeat) {
        $('repeatCertOptionsBtn')?.focus();
      }
    },
    onBlocked: () => {
      setCertAudioUiState('idle');
      setStatus(ui('statusAutoplayBlocked'));
    }
  });
}

function stopCertificateAnnouncement() {
  stopSpeaking();
  setCertAudioUiState('stopped');
  setStatus(ui('statusAnnounceStopped'));
}

$('announceCertBtn')?.addEventListener('click', () => announceCertificatePage({ focusRepeat: false }));
$('repeatCertOptionsBtn')?.addEventListener('click', () => announceCertificatePage({ focusRepeat: true }));
$('stopCertAudioBtn')?.addEventListener('click', stopCertificateAnnouncement);
document.querySelectorAll('[data-voice-cert]').forEach((btn) => {
  btn.addEventListener('click', () => startVoiceInput(CERT_VOICE_TARGET));
});


// ---------------------------------------------------------
// Guided Step 2 announcements (announce entered value + next field)
// ---------------------------------------------------------
let skipNextFocusSpeak = false;
const lastAnnouncedByField = {};

function focusWithoutInterrupt(element) {
  if (!element) return;
  skipNextFocusSpeak = true;
  try {
    element.focus({ preventScroll: false });
  } catch (_) {
    try { element.focus(); } catch (__) {}
  }
  window.setTimeout(() => {
    skipNextFocusSpeak = false;
  }, 150);
}

function getStep2FieldMeta(fieldId) {
  const specificLabel = $('specificField')?.querySelector('label')?.textContent || 'Additional details';
  const map = {
    fullName: { label: ui('fullNameLabel'), nextId: 'fatherName', nextLabel: ui('fatherNameLabel') },
    fatherName: { label: ui('fatherNameLabel'), nextId: 'phone', nextLabel: ui('phoneLabel') },
    phone: { label: ui('phoneLabel'), nextId: 'specific', nextLabel: specificLabel },
    specific: { label: specificLabel, nextId: 'toReview', nextLabel: null }
  };
  return map[fieldId] || null;
}

function formatSpokenFieldValue(fieldId, value) {
  const clean = String(value || '').trim();
  if (!clean) return '';
  if (fieldId === 'phone') {
    return clean.replace(/\D/g, '').split('').join(' ');
  }
  return clean;
}

function announceFieldAndNext(fieldId, rawValue, options = {}) {
  const meta = getStep2FieldMeta(fieldId);
  const clean = String(rawValue || '').trim();
  if (!meta || !clean) return;

  const spokenVal = formatSpokenFieldValue(fieldId, clean);
  const announcement = meta.nextLabel
    ? ui('fieldSavedNextField')(meta.label, spokenVal, meta.nextLabel)
    : ui('fieldSavedAllDone')(meta.label, spokenVal);

  lastAnnouncedByField[fieldId] = clean;
  setStatus(
    meta.nextLabel
      ? `${meta.label}: ${clean} → ${meta.nextLabel}`
      : `${meta.label}: ${clean}`,
    'success'
  );

  if (options.focusNext !== false && meta.nextId) {
    focusWithoutInterrupt($(meta.nextId));
  }

  speak(announcement, getLocale(), { rate: 0.88 });
}

function buildReviewAnnouncementItems() {
  const selected = document.querySelector('input[name="certificate"]:checked');
  const detailLabel = $('specificField')?.querySelector('label')?.textContent || 'Additional details';
  const items = [
    `${ui('step3Kicker')}. ${ui('step3Heading')}`
  ];
  if (selected) items.push(`${ui('reviewCert')}: ${getCertificateDisplayName(selected.value)}.`);
  const fullName = $('fullName')?.value.trim();
  if (fullName) items.push(`${ui('fullNameLabel')}: ${fullName}.`);
  const fatherName = $('fatherName')?.value.trim();
  if (fatherName) items.push(`${ui('fatherNameLabel')}: ${fatherName}.`);
  const phone = $('phone')?.value.trim();
  if (phone) items.push(`${ui('phoneLabel')}: ${formatSpokenFieldValue('phone', phone)}.`);
  const specific = $('specific')?.value.trim();
  if (specific) items.push(`${detailLabel}: ${specific}.`);
  items.push(ui('step3ReviewOutro'));
  return items;
}


// ---------------------------------------------------------
// Navigation
// ---------------------------------------------------------
function showStep(step) {
  ['stepService', 'stepDetails', 'stepReview'].forEach((id, index) => {
    $(id)?.classList.toggle('hidden', index !== step);
  });

  document.querySelectorAll('.side-step').forEach((element, index) => {
    element.classList.toggle('active', index === step);
    element.classList.toggle('done', index < step);
  });

  if (step === 0) {
    if (stepPromptTimer) window.clearTimeout(stepPromptTimer);
    if (document.body.classList.contains('mode-blind')) {
      stepPromptTimer = window.setTimeout(() => {
        stepPromptTimer = null;
        if (!recognition && !$('stepService')?.classList.contains('hidden')) {
          announceCertificatePage({ focusRepeat: false });
        }
      }, 450);
    }
  }
  if (step === 1) {
    stopActiveVoiceCapture();
    setCertAudioUiState('idle');
    if (stepPromptTimer) window.clearTimeout(stepPromptTimer);
    stepPromptTimer = window.setTimeout(() => {
      stepPromptTimer = null;
      if (!recognition) {
        focusWithoutInterrupt($('fullName'));
        speak(ui('step2FirstFieldPrompt')(ui('fullNameLabel')), getLocale(), { rate: 0.90 });
      }
    }, 180);
  }
  if (step === 2) {
    stopActiveVoiceCapture();
    setCertAudioUiState('idle');
    buildReview();
    if (document.body.classList.contains('mode-blind')) {
      if (stepPromptTimer) window.clearTimeout(stepPromptTimer);
      stepPromptTimer = window.setTimeout(() => {
        stepPromptTimer = null;
        if (!recognition && !$('stepReview')?.classList.contains('hidden')) {
          speakSequence(buildReviewAnnouncementItems(), getLocale(), { rate: 0.88 });
        }
      }, 250);
    }
  }
}


$('toDetails')?.addEventListener('click', () => {
  updateSpecificField();
  showStep(1);
});
$('backService')?.addEventListener('click', () => showStep(0));
$('backDetails')?.addEventListener('click', () => showStep(1));
$('toReview')?.addEventListener('click', () => {
  if (!validateForm()) return;
  showStep(2);
});
$('language')?.addEventListener('change', () => {
  const lang = getLocale();
  try { localStorage.setItem('sahayak-language', lang); } catch (_) {}
  setStatus(t('languageChanged'));
  if (!recognition) {
    speak(t('languageChanged'), lang, { rate: 0.90 });
  }
});


// ---------------------------------------------------------
// Certificate-specific field (10 certificates, localized)
// ---------------------------------------------------------
function updateSpecificField() {
  const selected = document.querySelector('input[name="certificate"]:checked');
  if (!selected || !$('specificField') || !$('specific')) return;
  const specMap = ui('certSpecific') || UI_I18N['en-IN'].certSpecific;
  const [label, placeholder] = specMap[selected.value] || ['Additional details', 'Enter details'];
  const labelElement = $('specificField').querySelector('label');
  if (labelElement) labelElement.textContent = label;
  $('specific').placeholder = placeholder;
  if (lastCertificateType !== null && lastCertificateType !== selected.value) {
    $('specific').value = '';
  }
  lastCertificateType = selected.value;
}

document.querySelectorAll('input[name="certificate"]').forEach((input, idx) => {
  input.addEventListener('change', () => {
    updateSpecificField();
    if (document.body.classList.contains('mode-blind') && !$('stepService')?.classList.contains('hidden')) {
      const meta = CERTIFICATE_META[idx];
      if (meta) {
        speak(ui('certAnnounceOption')(idx + 1, ui(meta[1]), ui(meta[2])), getLocale(), { rate: 0.90 });
      }
    }
  });
});


// ---------------------------------------------------------
// Validation
// ---------------------------------------------------------
function validateForm() {
  const requiredIds = ['fullName', 'fatherName', 'phone', 'specific'];
  for (const id of requiredIds) {
    const field = $(id);
    if (!field || !field.value.trim()) {
      field?.focus();
      setStatus(ui('statusCompleteAll'), 'error');
      return false;
    }
  }

  if (!/^[6-9]\d{9}$/.test($('phone').value.trim())) {
    $('phone').focus();
    setStatus(ui('statusInvalidPhone'), 'error');
    return false;
  }
  return true;
}


// ---------------------------------------------------------
// Review page
// ---------------------------------------------------------
function buildReview() {
  const selected = document.querySelector('input[name="certificate"]:checked');
  if (!selected || !$('reviewList')) return;
  const detailLabel = $('specificField')?.querySelector('label')?.textContent || 'Additional details';
  const entries = [
    [ui('reviewCert'), getCertificateDisplayName(selected.value)],
    [ui('fullNameLabel'), $('fullName')?.value.trim() || ''],
    [ui('fatherNameLabel'), $('fatherName')?.value.trim() || ''],
    [ui('phoneLabel'), $('phone')?.value.trim() || ''],
    [detailLabel, $('specific')?.value.trim() || '']
  ];
  $('reviewList').innerHTML = entries.map(([label, value]) =>
    `<div class="review-row"><dt>${escapeHtml(label)}</dt><dd>${escapeHtml(value)}</dd></div>`
  ).join('');
}


function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[character]));
}


// ---------------------------------------------------------
// Submission
// ---------------------------------------------------------
$('applicationForm')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!validateForm()) {
    showStep(1);
    return;
  }
  if (!currentUser || !idToken) {
    setStatus(ui('statusSignInRequired'), 'error');
    window.setTimeout(() => { window.location.href = window.location.protocol === 'file:' ? 'index.html' : '/'; }, 800);
    return;
  }

  const submitButton = $('submitBtn');
  if (submitButton) {
    submitButton.disabled = true;
    submitButton.textContent = ui('statusSubmitting');
  }

  try {
    const formType = document.querySelector('input[name="certificate"]:checked')?.value;
    const detailLabel = $('specificField')?.querySelector('label')?.textContent || 'Additional details';
    const answers = {
      fullName: $('fullName').value.trim(),
      fatherName: $('fatherName').value.trim(),
      phone: $('phone').value.trim(),
      specific: $('specific').value.trim(),
      specificLabel: detailLabel
    };

    const created = await apiFetch('/api/applications', {
      method: 'POST',
      body: JSON.stringify({ formType, language: getLocale(), answers })
    });

    const result = await apiFetch(`/api/applications/${created._id}`, {
      method: 'PUT',
      body: JSON.stringify({ status: 'completed' })
    });

    $('applicationForm')?.classList.add('hidden');
    $('successPanel')?.classList.remove('hidden');
    const refNumber = result.application?.referenceNumber || created._id;
    lastSubmittedTranscript = [
      'SAHAYAK — Application Transcript',
      `Reference Number: ${refNumber}`,
      `Certificate: ${formType}`,
      `Submitted Email: ${currentUser.email}`,
      `Language: ${languageNames[getLocale()] || getLocale()}`,
      `Full Name: ${answers.fullName}`,
      `Father / Guardian Name: ${answers.fatherName}`,
      `Mobile Number: ${answers.phone}`,
      `${detailLabel}: ${answers.specific}`
    ].join('\n');
    $('downloadTranscriptBtn')?.classList.remove('hidden');
    if ($('successText')) {
      $('successText').textContent = result.email?.sent
        ? ui('statusEmailSent')(currentUser.email)
        : ui('statusEmailPending')(currentUser.email, result.email?.reason || 'SMTP is not configured.');
    }
    if ($('referenceBox')) $('referenceBox').textContent = ui('statusRefNumber')(refNumber);
    setStatus(ui('statusRecorded'), 'success');
    speak(t('appRecorded'), getLocale(), { rate: 0.90 });
  } catch (error) {
    setStatus(error.message, 'error');
  } finally {
    if (submitButton) {
      submitButton.disabled = false;
      submitButton.textContent = ui('btnSubmit');
    }
  }
});


let lastSubmittedTranscript = '';
$('downloadTranscriptBtn')?.addEventListener('click', () => {
  if (!lastSubmittedTranscript) return;
  const blob = new Blob([lastSubmittedTranscript], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'sahayak-application-transcript.txt';
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
});


// ---------------------------------------------------------
// Reset / new application
// ---------------------------------------------------------
$('newApplication')?.addEventListener('click', () => {
  $('applicationForm')?.reset();
  $('applicationForm')?.classList.remove('hidden');
  $('successPanel')?.classList.add('hidden');
  $('downloadTranscriptBtn')?.classList.add('hidden');
  lastSubmittedTranscript = '';
  Object.keys(lastAnnouncedByField).forEach((k) => delete lastAnnouncedByField[k]);
  hideAllSuggestionBoxes();
  updateSpecificField();
  showStep(0);
  setStatus(ui('statusReadyNew'));
});


// ---------------------------------------------------------
// Accessibility: announce labels when blind mode is enabled
// + press Enter or confirm typed value to announce & advance
// ---------------------------------------------------------
document.querySelectorAll('input:not([type="radio"]), select, textarea').forEach((input) => {
  input.addEventListener('focus', () => {
    if (skipNextFocusSpeak) return;
    if (document.body.classList.contains('mode-blind')) {
      const label = input.labels?.[0]?.textContent || input.getAttribute('aria-label') || 'Input field';
      speak(label);
    }
  });
});

['fullName', 'fatherName', 'phone', 'specific'].forEach((fieldId) => {
  const el = $(fieldId);
  if (!el) return;
  el.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter') return;
    event.preventDefault();
    const val = el.value.trim();
    if (!val) return;
    if (fieldId === 'fullName' || fieldId === 'fatherName') {
      const box = $(fieldId === 'fullName' ? 'nameSuggestions' : 'fatherNameSuggestions');
      if (box) box.classList.add('hidden');
    }
    announceFieldAndNext(fieldId, val, { focusNext: true });
  });
  el.addEventListener('change', () => {
    if (!document.body.classList.contains('mode-blind')) return;
    const val = el.value.trim();
    if (!val || lastAnnouncedByField[fieldId] === val) return;
    announceFieldAndNext(fieldId, val, { focusNext: false });
  });
});


// ---------------------------------------------------------
// Voice input buttons
// ---------------------------------------------------------
document.querySelectorAll('[data-voice]').forEach((button) => {
  button.addEventListener('click', () => startVoiceInput(button.dataset.voice));
});


// ---------------------------------------------------------
// Voice input (Web Speech API + universal 16kHz WAV -> Cloudflare Whisper fallback)
// ---------------------------------------------------------
let activeWavSession = null;
let speechApiNetworkBlocked = false;

function mergeFloat32Chunks(chunks, totalLength) {
  const result = new Float32Array(totalLength);
  let offset = 0;
  for (const chunk of chunks) {
    result.set(chunk, offset);
    offset += chunk.length;
  }
  return result;
}

function downsampleTo16kHz(samples, inputRate) {
  if (inputRate === 16000) return samples;
  const ratio = inputRate / 16000;
  const newLength = Math.max(1, Math.round(samples.length / ratio));
  const output = new Float32Array(newLength);
  for (let i = 0; i < newLength; i++) {
    const start = Math.floor(i * ratio);
    const end = Math.min(samples.length, Math.floor((i + 1) * ratio));
    let sum = 0;
    let count = 0;
    for (let j = start; j < end; j++) {
      sum += samples[j];
      count++;
    }
    output[i] = count > 0 ? sum / count : 0;
  }
  return output;
}

function encodeWav16BitMono(samples, sampleRate = 16000) {
  const buffer = new ArrayBuffer(44 + samples.length * 2);
  const view = new DataView(buffer);
  const writeStr = (offset, str) => {
    for (let i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i));
  };
  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + samples.length * 2, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, 1, true); // Mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true); // byte rate
  view.setUint16(32, 2, true); // block align
  view.setUint16(34, 16, true); // 16-bit
  writeStr(36, 'data');
  view.setUint32(40, samples.length * 2, true);
  let offset = 44;
  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7FFF, true);
    offset += 2;
  }
  return new Blob([buffer], { type: 'audio/wav' });
}

function setVoiceButtonsRecording(fieldId, active) {
  if (fieldId === CERT_VOICE_TARGET) {
    document.querySelectorAll('[data-voice-cert]').forEach((el) => el.classList.toggle('recording', active));
    return;
  }
  document.querySelector(`[data-voice="${fieldId}"]`)?.classList.toggle('recording', active);
}

function getVoiceFieldLabel(fieldId) {
  if (fieldId === CERT_VOICE_TARGET) return ui('voiceCertLabel');
  const input = $(fieldId);
  return input?.labels?.[0]?.textContent || 'your answer';
}

function handleRecognizedFieldText(fieldId, rawText, alternatives = []) {
  const trimmed = String(rawText || '').trim();
  if (!trimmed) {
    setStatus(t('noSpeechCaptured'));
    return;
  }
  if (fieldId === CERT_VOICE_TARGET) {
    handleSpokenCertificateChoice(trimmed, alternatives);
    return;
  }
  const input = $(fieldId);
  if (!input) {
    setStatus(t('noSpeechCaptured'));
    return;
  }
  const normalized = normalizeVoiceFieldValue(fieldId, trimmed);
  input.value = normalized;
  if (fieldId === 'fullName' || fieldId === 'fatherName') {
    renderNameSuggestions(normalized, alternatives, fieldId);
  } else {
    announceFieldAndNext(fieldId, input.value, { focusNext: true });
  }
}

async function finishWavSession(session, cancelled = false) {
  if (!session || session.done) return;
  session.done = true;

  if (session.maxTimer) window.clearTimeout(session.maxTimer);
  setVoiceButtonsRecording(session.fieldId, false);
  if (activeWavSession === session) activeWavSession = null;

  try { session.processor?.disconnect(); } catch (_) {}
  try { session.source?.disconnect(); } catch (_) {}
  try { session.silentGain?.disconnect(); } catch (_) {}
  if (session.stream) {
    session.stream.getTracks().forEach((tr) => {
      try { tr.stop(); } catch (_) {}
    });
  }
  if (session.audioCtx && session.audioCtx.state !== 'closed') {
    try { await session.audioCtx.close(); } catch (_) {}
  }

  if (cancelled) return;

  if (!session.totalSamples || session.totalSamples < session.sampleRate * 0.25) {
    setStatus(t('noSpeechCaptured'));
    return;
  }

  const merged = mergeFloat32Chunks(session.chunks, session.totalSamples);
  // Check peak volume to avoid sending pure silence to Whisper
  let peak = 0;
  for (let i = 0; i < merged.length; i++) {
    const abs = Math.abs(merged[i]);
    if (abs > peak) peak = abs;
  }
  if (peak < 0.008) {
    setStatus(t('noSpeechCaptured'));
    return;
  }

  const pcm16k = downsampleTo16kHz(merged, session.sampleRate);
  const wavBlob = encodeWav16BitMono(pcm16k, 16000);

  setStatus(ui('statusTranscribing'), 'listening');
  try {
    const response = await fetch(`${API_URL}/api/stt?lang=${encodeURIComponent(session.lang)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'audio/wav' },
      body: wavBlob
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok || !payload.success) {
      throw new Error(payload.message || `Transcription failed (${response.status})`);
    }
    handleRecognizedFieldText(session.fieldId, payload.text, []);
  } catch (error) {
    setStatus(error.message || 'Could not transcribe audio. Please try again or type your answer.', 'error');
  }
}

async function recordAndTranscribeWithWhisper(fieldId) {
  // If already recording, finish & transcribe (or switch field)
  if (activeWavSession) {
    const sameField = activeWavSession.fieldId === fieldId;
    await finishWavSession(activeWavSession, !sameField);
    if (sameField) return;
  }

  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !AudioCtx) {
    setStatus('Microphone recording is unavailable in this browser. Please type your answer.', 'error');
    return;
  }

  const isCertVoice = fieldId === CERT_VOICE_TARGET;
  const input = isCertVoice ? null : $(fieldId);
  const fieldLabel = getVoiceFieldLabel(fieldId);
  const lang = getLocale();
  if (!isCertVoice && !input) {
    setStatus('The selected voice-input field could not be found.', 'error');
    return;
  }

  stopSpeaking();
  if (isCertVoice) setCertAudioUiState('idle');
  setStatus(ui('statusOpeningMic')(fieldLabel), 'listening');

  let stream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      audio: {
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true
      }
    });
  } catch (err) {
    const msg = err?.name === 'NotAllowedError'
      ? 'Microphone permission is blocked. Allow microphone access in browser settings.'
      : err?.name === 'NotFoundError'
        ? 'No microphone was detected. Check your input device.'
        : 'Could not access the microphone. Check permissions or type your answer.';
    setStatus(msg, 'error');
    return;
  }

  let audioCtx;
  try {
    audioCtx = new AudioCtx();
    if (audioCtx.state === 'suspended') {
      await audioCtx.resume();
    }
  } catch (err) {
    stream.getTracks().forEach((tr) => tr.stop());
    setStatus('Could not start audio capture. Please try again or type your answer.', 'error');
    return;
  }

  const source = audioCtx.createMediaStreamSource(stream);
  const processor = audioCtx.createScriptProcessor(4096, 1, 1);
  // Route through zero-gain node so audio processes without echoing through speakers
  const silentGain = audioCtx.createGain();
  silentGain.gain.value = 0;

  const session = {
    fieldId,
    lang,
    stream,
    audioCtx,
    source,
    processor,
    silentGain,
    sampleRate: audioCtx.sampleRate,
    chunks: [],
    totalSamples: 0,
    heardSpeech: false,
    lastLoudAt: 0,
    startedAt: Date.now(),
    done: false,
    maxTimer: null
  };

  processor.onaudioprocess = (event) => {
    if (session.done) return;
    const channelData = event.inputBuffer.getChannelData(0);
    const copy = new Float32Array(channelData.length);
    copy.set(channelData);
    session.chunks.push(copy);
    session.totalSamples += copy.length;

    // Simple RMS voice-activity & silence detection
    let sumSq = 0;
    for (let i = 0; i < copy.length; i++) sumSq += copy[i] * copy[i];
    const rms = Math.sqrt(sumSq / copy.length);
    const now = Date.now();
    if (rms > 0.018) {
      session.heardSpeech = true;
      session.lastLoudAt = now;
    } else if (session.heardSpeech && (now - session.lastLoudAt) > 1500 && (now - session.startedAt) > 1000) {
      // Auto-stop 1.5s after user finishes speaking
      finishWavSession(session, false);
    }
  };

  source.connect(processor);
  processor.connect(silentGain);
  silentGain.connect(audioCtx.destination);

  activeWavSession = session;
  setVoiceButtonsRecording(fieldId, true);
  setStatus(`${t('listeningFor')(fieldLabel)}`, 'listening');

  // Safety cap at 10 seconds
  session.maxTimer = window.setTimeout(() => {
    finishWavSession(session, false);
  }, 10000);
}

function startVoiceInput(fieldId) {
  // If WAV Whisper recorder is currently running, tapping mic stops & submits it immediately
  if (activeWavSession) {
    recordAndTranscribeWithWhisper(fieldId);
    return;
  }

  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition || speechApiNetworkBlocked) {
    recordAndTranscribeWithWhisper(fieldId);
    return;
  }

  // Stop any active recognition and speech playback first
  if (recognition) {
    try { recognition.abort(); } catch (_) {}
  }

  const wasSpeaking = isSpeaking || Boolean(activeAudio) || Boolean(window.speechSynthesis && (window.speechSynthesis.speaking || window.speechSynthesis.pending));
  const msSinceSpeechEnd = Date.now() - lastSpeechEndAt;
  stopSpeaking();
  lastRecognitionAlternatives = [];

  const currentRecognition = new SpeechRecognition();
  recognition = currentRecognition;
  currentRecognition.lang = getLocale();
  currentRecognition.continuous = false;
  currentRecognition.interimResults = true;
  currentRecognition.maxAlternatives = 8;

  const isCertVoice = fieldId === CERT_VOICE_TARGET;
  const input = isCertVoice ? null : $(fieldId);
  const fieldLabel = getVoiceFieldLabel(fieldId);
  if (!isCertVoice && !input) {
    setStatus('The selected voice-input field could not be found.', 'error');
    recognition = null;
    return;
  }
  if (isCertVoice) setCertAudioUiState('idle');

  let finalTranscript = '';
  let gotResult = false;
  let hadError = false;
  let switchedToWhisper = false;
  let hasStarted = false;
  let startWatchdog = null;

  const settleDelayMs = wasSpeaking
    ? 220
    : (msSinceSpeechEnd < 250 ? Math.max(40, 250 - msSinceSpeechEnd) : 40);

  setStatus(ui('statusOpeningMic')(fieldLabel), 'listening');

  window.setTimeout(() => {
    if (recognition !== currentRecognition) return;
    try {
      startWatchdog = window.setTimeout(() => {
        if (recognition === currentRecognition && !hasStarted) {
          setVoiceButtonsRecording(fieldId, false);
          try { currentRecognition.abort(); } catch (_) {}
          recognition = null;
          speechApiNetworkBlocked = true;
          recordAndTranscribeWithWhisper(fieldId);
        }
      }, 3000);
      currentRecognition.start();
    } catch (error) {
      if (startWatchdog) window.clearTimeout(startWatchdog);
      setVoiceButtonsRecording(fieldId, false);
      if (recognition === currentRecognition) recognition = null;
      recordAndTranscribeWithWhisper(fieldId);
    }
  }, settleDelayMs);

  currentRecognition.onstart = () => {
    if (recognition !== currentRecognition) return;
    hasStarted = true;
    if (startWatchdog) {
      window.clearTimeout(startWatchdog);
      startWatchdog = null;
    }
    setVoiceButtonsRecording(fieldId, true);
    setStatus(t('listeningFor')(fieldLabel), 'listening');
  };

  currentRecognition.onresult = (event) => {
    let interim = '';
    gotResult = true;
    for (let i = event.resultIndex; i < event.results.length; i++) {
      const result = event.results[i];
      if (result.isFinal) {
        finalTranscript += ` ${result[0].transcript}`;
        for (let j = 0; j < result.length; j++) {
          const alt = result[j];
          if (alt.transcript?.trim()) {
            lastRecognitionAlternatives.push({ text: alt.transcript.trim(), confidence: alt.confidence || 0 });
          }
        }
      } else {
        interim += ` ${result[0].transcript}`;
      }
    }
    if (interim.trim()) setStatus(ui('statusHearing')(interim.trim()), 'listening');
    if (finalTranscript.trim() && input) {
      input.value = normalizeVoiceFieldValue(fieldId, finalTranscript);
    }
  };

  currentRecognition.onerror = (event) => {
    if (event.error === 'network' || event.error === 'service-not-allowed') {
      speechApiNetworkBlocked = true;
      switchedToWhisper = true;
      if (startWatchdog) {
        window.clearTimeout(startWatchdog);
        startWatchdog = null;
      }
      setVoiceButtonsRecording(fieldId, false);
      if (recognition === currentRecognition) recognition = null;
      setStatus(ui('statusSwitchingCloud'), 'listening');
      recordAndTranscribeWithWhisper(fieldId);
      return;
    }

    hadError = event.error !== 'aborted';
    const messages = {
      'not-allowed': 'Microphone permission is blocked. Allow microphone access in browser settings.',
      'no-speech': 'No speech detected. Wait for "Listening…" and speak clearly.',
      'audio-capture': 'No microphone was detected. Check your input device.',
      'aborted': 'Voice input stopped.'
    };
    if (event.error !== 'aborted') setStatus(messages[event.error] || `Voice input error: ${event.error}. You can type your answer.`, 'error');
  };

  currentRecognition.onend = () => {
    if (switchedToWhisper) return;
    if (startWatchdog) {
      window.clearTimeout(startWatchdog);
      startWatchdog = null;
    }
    setVoiceButtonsRecording(fieldId, false);
    if (recognition === currentRecognition) recognition = null;
    const trimmed = finalTranscript.trim();
    if (!trimmed) {
      if (!gotResult && !hadError) {
        setStatus(t('noSpeechCaptured'));
      }
      return;
    }
    handleRecognizedFieldText(fieldId, trimmed, lastRecognitionAlternatives);
  };
}


// ---------------------------------------------------------
// Name suggestions - applicant and father/guardian fields
// ---------------------------------------------------------
function ensureSuggestionBox(fieldId) {
  const input = $(fieldId);
  if (!input) return null;
  const boxId = fieldId === 'fullName' ? 'nameSuggestions' : 'fatherNameSuggestions';
  let box = $(boxId);
  if (!box) {
    box = document.createElement('div');
    box.id = boxId;
    box.className = 'suggestions hidden';
    box.setAttribute('aria-live', 'polite');
    box.setAttribute('role', 'list');
    const field = input.closest('.field') || input.parentElement;
    field?.appendChild(box);
  }
  return box;
}


function hideAllSuggestionBoxes() {
  ['nameSuggestions', 'fatherNameSuggestions'].forEach((id) => {
    const box = $(id);
    if (box) {
      box.classList.add('hidden');
      box.innerHTML = '';
    }
  });
}


function renderNameSuggestions(raw, alternatives = [], fieldId = 'fullName') {
  const input = $(fieldId);
  const box = ensureSuggestionBox(fieldId);
  const { base, others: otherNames } = rankNameSpellingOptions(raw, alternatives, 5);
  if (!box || !input || !base) {
    box?.classList.add('hidden');
    if (box) box.innerHTML = '';
    return;
  }

  // Keep the normalized/clean spelling directly in the field
  input.value = base;

  // Keep the suggestion box directly under the correct field.
  const field = input.closest('.field') || input.parentElement;
  if (field && box.parentElement !== field) field.appendChild(box);

  const heading = fieldId === 'fullName' ? t('confirmApplicantName') : t('confirmGuardianName');
  const safeBase = escapeHtml(base);
  const lang = getLocale();
  const allOptions = [base, ...otherNames];

  const readAllOptions = () => {
    const spokenList = allOptions.map((name, i) => t('optionLabel')(i + 1, name));
    speakSequence(spokenList, lang);
  };

  let html = `<div class="suggestion-title">${escapeHtml(heading)}</div>`;
  html += `<div class="suggestion-option"><button type="button" class="suggestion-choice" data-confirm-name="1">✓ ${escapeHtml(t('confirmBtn'))}: ${safeBase}</button><button type="button" class="suggestion-speak" data-hear-name="base" aria-label="${escapeHtml(t('hearBtn'))}">🔊 ${escapeHtml(t('hearBtn'))}</button></div>`;
  if (otherNames.length) {
    html += `<div class="suggestion-title">${escapeHtml(t('otherSpellings'))}</div>`;
    otherNames.forEach((name, index) => {
      html += `<div class="suggestion-option"><button type="button" class="suggestion-choice" data-name-choice="${index}">${index + 2}. ${escapeHtml(name)}</button><button type="button" class="suggestion-speak" data-name-hear="${index}" aria-label="${escapeHtml(t('hearBtn'))}">🔊 ${escapeHtml(t('hearBtn'))}</button></div>`;
    });
  } else {
    html += `<p class="suggestion-note">${escapeHtml(t('noAlternate'))}</p>`;
  }
  html += `<div class="suggestion-option"><button type="button" class="suggestion-choice" data-hear-all="1">🔊 ${escapeHtml(t('hearAllBtn'))}</button><button type="button" class="suggestion-choice" data-retry-name="1">🎤 ${escapeHtml(t('retryBtn'))}</button></div>`;

  box.innerHTML = html;
  box.classList.remove('hidden');

  box.querySelector('[data-confirm-name]')?.addEventListener('click', () => {
    input.value = base;
    box.classList.add('hidden');
    announceFieldAndNext(fieldId, base, { focusNext: true });
  });
  box.querySelector('[data-hear-name="base"]')?.addEventListener('click', () => speak(base, lang, { rate: 0.80 }));
  box.querySelector('[data-hear-all]')?.addEventListener('click', readAllOptions);
  box.querySelectorAll('[data-name-choice]').forEach((button) => {
    button.addEventListener('click', () => {
      const chosen = otherNames[Number(button.dataset.nameChoice)];
      if (!chosen) return;
      input.value = chosen;
      box.classList.add('hidden');
      announceFieldAndNext(fieldId, chosen, { focusNext: true });
    });
  });
  box.querySelectorAll('[data-name-hear]').forEach((button) => {
    button.addEventListener('click', () => {
      const name = otherNames[Number(button.dataset.nameHear)];
      if (name) speak(name, lang, { rate: 0.80 });
    });
  });
  box.querySelector('[data-retry-name]')?.addEventListener('click', () => {
    box.classList.add('hidden');
    startVoiceInput(fieldId);
  });

  // Immediately announce the recognized name after input is taken
  // (in Voice Guidance mode, also read back all spelling options automatically)
  const fieldLabel = fieldId === 'fullName' ? ui('fullNameLabel') : ui('fatherNameLabel');
  window.setTimeout(() => {
    if (box.classList.contains('hidden') || recognition) return;
    if (document.body.classList.contains('mode-blind')) {
      const spokenList = [
        ui('nameCapturedPrompt')(fieldLabel, base),
        ...allOptions.map((name, i) => t('optionLabel')(i + 1, name))
      ];
      speakSequence(spokenList, lang, { rate: 0.88 });
    } else {
      speak(ui('nameCapturedPrompt')(fieldLabel, base), lang, { rate: 0.90 });
    }
  }, 180);
}


// ---------------------------------------------------------
// Theme toggle - supports either ID used by earlier HTML versions
// ---------------------------------------------------------
(function setupTheme() {
  const toggle = $('darkModeToggle') || $('themeToggle');
  const icon = $('themeIcon');
  const key = 'sahayak-theme';
  let saved = 'light';
  try { saved = localStorage.getItem(key) || 'light'; } catch (_) {}

  function applyTheme(theme) {
    const dark = theme === 'dark';
    document.documentElement.setAttribute('data-theme', theme);
    document.body.setAttribute('data-theme', theme);
    if (toggle) {
      toggle.setAttribute('aria-label', dark ? ui('themeToLight') : ui('themeToDark'));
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


// ---------------------------------------------------------
// Accessibility mode (read from login preferences in localStorage)
// ---------------------------------------------------------
(function setupAccessibilityMode() {
  const select = $('accessibilityMode');
  const validModes = new Set(['none', 'lowVision', 'blind', 'deaf']);
  const saved = getAccessibilityMode();

  function applyMode(mode) {
    const safeMode = validModes.has(mode) ? mode : 'none';
    document.body.setAttribute('data-accessibility', safeMode);
    document.body.classList.toggle('low-vision', safeMode === 'lowVision');
    document.body.classList.toggle('mode-blind', safeMode === 'blind');
    document.body.classList.toggle('mode-deaf', safeMode === 'deaf');
    if (select && select.value !== safeMode) select.value = safeMode;
    try { localStorage.setItem('sahayak-accessibility-mode', safeMode); } catch (_) {}
  }

  applyMode(saved);
  select?.addEventListener('change', () => {
    applyMode(select.value);
    const modeMessages = t('modes');
    const msg = modeMessages[select.value] || modeMessages.none;
    setStatus(msg);
    if (select.value === 'blind') speak(modeMessages.blind, getLocale(), { rate: 0.90 });
  });
})();


// ---------------------------------------------------------
// Restore saved login preferences & translate all portal UI text
// ---------------------------------------------------------
(function restoreLoginPreferences() {
  let profile = null;
  try {
    const raw = localStorage.getItem('sahayak-profile');
    if (raw) profile = JSON.parse(raw);
  } catch (_) {}

  const lang = getLocale();
  if ($('language') && I18N[lang]) {
    $('language').value = lang;
  }
  applyUiTranslations(lang);

  if (profile?.email && !currentUser) {
    const badge = $('signedInBadge');
    if (badge) {
      badge.textContent = `● ${profile.email}`;
      badge.classList.remove('hidden');
    }
    setStatus(ui('statusSignedIn')(profile.email));
  }
})();


// Initial UI state
updateSpecificField();
showStep(0);

