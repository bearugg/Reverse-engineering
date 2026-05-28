const path = require("path");
const Database = require("better-sqlite3");
const bcrypt = require("bcryptjs");

const dbPath = path.join(process.cwd(), "database.sqlite");
const db = new Database(dbPath);

const timestamp = new Date().toISOString().replace(/[-:.TZ]/g, "").slice(0, 14);
const username = `test_delete_${timestamp}`;
const email = `test_delete_${timestamp}@example.local`;
const password = "Test1234!";
const nome = "Test";
const cognome = "Delete";
const role = "user";

const hashedPassword = bcrypt.hashSync(password, 10);

const stmt = db.prepare(
  "INSERT INTO users (username, nome, cognome, email, password, role) VALUES (?, ?, ?, ?, ?, ?)"
);

const result = stmt.run(username, nome, cognome, email, hashedPassword, role);

console.log("Test user created:");
console.log(`username: ${username}`);
console.log(`email: ${email}`);
console.log(`password: ${password}`);
console.log(`userId: ${result.lastInsertRowid}`);
