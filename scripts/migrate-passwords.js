const path = require("path");
const Database = require("better-sqlite3");
const bcrypt = require("bcryptjs");

const dbPath = path.join(process.cwd(), "database.sqlite");
const db = new Database(dbPath);

const users = db.prepare("SELECT id, password FROM users").all();
const update = db.prepare("UPDATE users SET password = ? WHERE id = ?");

let updated = 0;
let skipped = 0;

for (const user of users) {
  const pwd = user.password;

  if (typeof pwd === "string" && pwd.startsWith("$2")) {
    skipped += 1;
    continue;
  }

  if (typeof pwd !== "string" || pwd.length === 0) {
    skipped += 1;
    continue;
  }

  const hashed = bcrypt.hashSync(pwd, 10);
  update.run(hashed, user.id);
  updated += 1;
}

console.log("Password migration complete");
console.log("Updated:", updated);
console.log("Skipped:", skipped);
