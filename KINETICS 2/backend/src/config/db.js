const { initLocalDb } = require('./localDb');

async function connectDB() {
  const info = initLocalDb();
  console.log(`Local JSON database ready: ${info.path} (${info.users} users, ${info.applications} applications)`);
  return info;
}

module.exports = connectDB;

