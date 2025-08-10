const Database = require('better-sqlite3');
const db = new Database('data.db');

db.exec(`
CREATE TABLE IF NOT EXISTS subscriptions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  endpoint TEXT UNIQUE,
  p256dh TEXT,
  auth TEXT,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);
`);

module.exports = {
  addSubscription(sub){
    const stmt = db.prepare(`INSERT OR IGNORE INTO subscriptions(endpoint,p256dh,auth) VALUES (?,?,?)`);
    stmt.run(sub.endpoint, sub.keys.p256dh, sub.keys.auth);
  },
  allSubscriptions(){
    return db.prepare(`SELECT endpoint,p256dh,auth FROM subscriptions`).all();
  },
  remove(endpoint){
    db.prepare(`DELETE FROM subscriptions WHERE endpoint=?`).run(endpoint);
  }
};
