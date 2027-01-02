const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const DEFAULT_DB_PATH = path.resolve(__dirname, '../../data/db.json');

function getDbPath() {
  if (process.env.LOCAL_DB_PATH) {
    return path.resolve(__dirname, '../../', process.env.LOCAL_DB_PATH);
  }
  return DEFAULT_DB_PATH;
}

function emptyStore() {
  return { users: [], applications: [] };
}

function ensureStoreFile() {
  const dbPath = getDbPath();
  const dir = path.dirname(dbPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (!fs.existsSync(dbPath)) {
    writeStore(emptyStore());
  }
  return dbPath;
}

function readStore() {
  const dbPath = ensureStoreFile();
  const raw = fs.readFileSync(dbPath, 'utf8').trim();
  if (!raw) return emptyStore();
  const parsed = JSON.parse(raw);
  return {
    users: Array.isArray(parsed.users) ? parsed.users : [],
    applications: Array.isArray(parsed.applications) ? parsed.applications : []
  };
}

function writeStore(store) {
  const dbPath = getDbPath();
  const dir = path.dirname(dbPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  const tmpPath = `${dbPath}.${process.pid}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(store, null, 2), 'utf8');
  fs.renameSync(tmpPath, dbPath);
}

function generateId() {
  return crypto.randomBytes(12).toString('hex');
}

function isValidId(id) {
  return typeof id === 'string' && /^[a-f0-9]{24}$/i.test(id);
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function initLocalDb() {
  ensureStoreFile();
  const store = readStore();
  return {
    engine: 'local-json',
    path: getDbPath(),
    users: store.users.length,
    applications: store.applications.length
  };
}

function getDbStatus() {
  try {
    const dbPath = getDbPath();
    return fs.existsSync(dbPath) ? 'local-json (ready)' : 'local-json (initializing)';
  } catch {
    return 'local-json (error)';
  }
}

function upsertUser(firebaseUid, setFields = {}, defaultsOnInsert = {}) {
  const store = readStore();
  const now = new Date().toISOString();
  const index = store.users.findIndex((u) => u.firebaseUid === firebaseUid);

  if (index === -1) {
    const user = {
      _id: generateId(),
      firebaseUid,
      name: 'KINETICS User',
      phone: null,
      email: null,
      preferredLanguage: 'en-IN',
      accessibilityMode: 'none',
      ...defaultsOnInsert,
      ...setFields,
      createdAt: now,
      updatedAt: now
    };
    store.users.push(user);
    writeStore(store);
    return clone(user);
  }

  const updated = {
    ...store.users[index],
    ...setFields,
    firebaseUid,
    updatedAt: now
  };
  store.users[index] = updated;
  writeStore(store);
  return clone(updated);
}

function findUserByFirebaseUid(firebaseUid) {
  const store = readStore();
  const found = store.users.find((u) => u.firebaseUid === firebaseUid);
  return found ? clone(found) : null;
}

function createApplication({ userId, formType, language = 'en-IN', answers = {} }) {
  const store = readStore();
  const now = new Date().toISOString();
  const application = {
    _id: generateId(),
    userId,
    formType,
    language,
    answers: clone(answers),
    status: 'in_progress',
    referenceNumber: null,
    confirmationEmailSentAt: null,
    createdAt: now,
    updatedAt: now
  };
  store.applications.push(application);
  writeStore(store);
  return clone(application);
}

function findApplicationByIdAndUser(id, userId) {
  const store = readStore();
  const found = store.applications.find((a) => a._id === id && a.userId === userId);
  return found ? clone(found) : null;
}

function updateApplicationByIdAndUser(id, userId, patch) {
  const store = readStore();
  const index = store.applications.findIndex((a) => a._id === id && a.userId === userId);
  if (index === -1) return null;

  const current = store.applications[index];
  const updated = {
    ...current,
    ...patch,
    _id: current._id,
    userId: current.userId,
    createdAt: current.createdAt,
    updatedAt: new Date().toISOString()
  };
  store.applications[index] = updated;
  writeStore(store);
  return clone(updated);
}

function listApplicationsByUser(userId) {
  const store = readStore();
  return store.applications
    .filter((a) => a.userId === userId)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .map(clone);
}

module.exports = {
  initLocalDb,
  getDbStatus,
  getDbPath,
  isValidId,
  upsertUser,
  findUserByFirebaseUid,
  createApplication,
  findApplicationByIdAndUser,
  updateApplicationByIdAndUser,
  listApplicationsByUser
};
