# KINETICS 2

An upgraded accessible certificate-application demo built from the supplied KINETICS frontend and backend.

## What's improved

- Unified, responsive certificate application experience.
- Persistent light/dark theme toggle.
- Language selector (English, Hindi, Kannada, Tamil, Telugu and Malayalam).
- Accessibility modes: Standard, Low Vision, Voice Guidance and Visual Guidance.
- Browser speech recognition with interim feedback, confidence alternatives, microphone error messages and typed fallback.
- Speech synthesis for spoken prompts and name choices.
- Name confirmation suggestions. For example, a recognised `Harry` can offer `Harry` and `Hairy`; each option can be spoken and selected.
- Google sign-in through Firebase Authentication.
- Firebase-token-protected API routes; applications are scoped to the authenticated user's Firebase UID.
- Application receipt with a reference number.
- Optional confirmation email sent to the verified email on the signed-in Google account.
- Safer configuration: no `.env` file or Firebase private service-account key is included.

## Project layout

```text
D:\DOWNLOADS\KINETICS 2\KINETICS 2\
├── ai/
│   ├── data/
│   ├── models/
│   │   └── sahayak_voice_field_classifier.pkl
│   ├── voice_model_api.py
│   ├── train_voice_extraction.py
│   ├── train_model.py
│   ├── train_model_v2.py
│   └── test_model.py
└── KINETICS 2/
    ├── backend/
    │   ├── src/
    │   │   ├── config/
    │   │   ├── controllers/
    │   │   ├── middleware/
    │   │   ├── models/
    │   │   ├── routes/
    │   │   └── services/
    │   ├── .env.example
    │   ├── .gitignore
    │   ├── package.json
    │   └── server.js
    └── frontend/
        ├── app.js (legacy copy)
        └── sahayak-ui/
            ├── assets/sahayak-logo.jpeg
            ├── index.html
            ├── app.js
            └── style.css
```

## 1. Configure Firebase (required for sign-in)

The frontend currently contains the Firebase Web configuration for project `sahayak-87847`. Firebase Web API keys are intended to be present in browser apps; protect your Firebase project with Authentication settings, authorized domains and security rules.

1. Open the Firebase Console for project `sahayak-87847`.
2. Enable **Authentication → Sign-in method → Google**.
3. Add `localhost` and `127.0.0.1` to Authentication → Settings → Authorized domains if they are not already present.
4. In Project settings → Service accounts, generate a new private key for **this same project (`sahayak-87847`)**.
5. Save the downloaded JSON as `KINETICS 2/backend/src/config/serviceAccountKey.json`.
6. Do not commit or share that JSON file.

## 2. Configure the backend

From the `backend` directory:

```bash
cp .env.example .env
```

Edit `.env` and set:

- `LOCAL_DB_PATH` — optional; defaults to `./data/db.json` (local JSON storage — no MongoDB required).
- `GOOGLE_APPLICATION_CREDENTIALS=./src/config/serviceAccountKey.json`
- `GEMINI_API_KEY` — optional; used only for the explain/validate helper endpoints.
- `PYTHON_AI_URL` — optional; defaults to `http://127.0.0.1:8001` for the voice field classifier API.
- `FRONTEND_ORIGIN` — add the exact origin used by your local frontend server.

Install and start:

```bash
npm install
npm run dev
```

The API should be available at `http://localhost:5000`. Health check: `http://localhost:5000/api/health`.

## 2b. Run the Python AI voice field classifier (optional)

From the `ai` directory, use the `.venv` virtual environment (which has FastAPI, Uvicorn, Pydantic, scikit-learn, and joblib installed; `venv` is missing FastAPI/Uvicorn/Pydantic):

```bash
.\.venv\Scripts\python.exe voice_model_api.py
```

Or with Uvicorn directly:

```bash
.\.venv\Scripts\uvicorn.exe voice_model_api:app --host 127.0.0.1 --port 8001
```

Health check: `http://127.0.0.1:8001/health`.

## 3. Run the frontend

Use a local web server rather than opening `index.html` as a `file://` URL. From the `KINETICS 2/frontend/sahayak-ui` directory, either use VS Code Live Server or:

```bash
python -m http.server 5500
```

Open `http://localhost:5500`.

Google sign-in and microphone access require a secure context. `localhost` is treated as secure by modern browsers. Allow microphone access when prompted. Chrome or Edge generally provide the best Web Speech API support; availability and language accuracy depend on the browser and operating system.

If the backend runs on another machine or port, set `window.KINETICS_API_URL` before `app.js` loads in `index.html`.

## 4. Enable confirmation emails (optional)

The application is saved even when email is not configured. To send an email acknowledgement, configure all SMTP values in `backend/.env`:

```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your.sender@gmail.com
SMTP_PASS=your-google-app-password
SMTP_FROM="KINETICS <your.sender@gmail.com>"
```

For Gmail, use a Google **App Password** (which requires 2-Step Verification), not your normal Google account password. You can also use another SMTP provider. Keep SMTP credentials private and never put them in frontend JavaScript.

After a successful submission, KINETICS sends an acknowledgement to the verified email address in the Firebase ID token. If SMTP is not configured or email delivery fails, the application remains saved and the UI explains that email acknowledgement was not sent.

## 5. Security and demo limitations

- Applications can only be read or updated by the Firebase UID that created them.
- Email recipients are taken from the verified Firebase token, not from a user-editable form field.
- User-entered values are escaped before being inserted into the HTML receipt.
- `.env`, Firebase service-account JSON, `node_modules` and logs are excluded from version control.
- The portal generates a **demo acknowledgement only**. It does not submit applications to a real government department, issue official certificates, or verify government eligibility.
- Do not enter Aadhaar numbers, bank details, passwords or other highly sensitive information.
- Name suggestions are possible spelling alternatives, not an identity check or an automatic correction. The applicant must select the intended spelling.
- Speech recognition is browser-provided, not a custom-trained model. Recognition may require internet access and can vary by accent, noise, microphone and browser. Always review the transcript before submitting.

## Troubleshooting

- **Google sign-in fails:** verify that Google sign-in is enabled, localhost is an authorized domain, and the frontend and backend Firebase credentials belong to the same project.
- **401 from the API:** verify the service-account JSON matches the frontend Firebase project and restart the backend.
- **MongoDB connection fails:** check `MONGO_URI` and the Atlas IP access list.
- **Microphone unavailable:** use localhost, allow microphone permission, check the OS input device, and try Chrome/Edge.
- **Email not sent:** check SMTP host, port, username, app password and provider logs. Email is optional; the application record is still saved.
