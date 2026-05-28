const Database = require('better-sqlite3');
const db = new Database('./database.sqlite');

console.log('=== TABELLE ===');
const tables = db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all();
console.log(tables);

console.log('\n=== STRUTTURA TABELLA RACCOLTE ===');
const raccolteStructure = db.pragma('table_info(raccolte)');
console.log(raccolteStructure);

console.log('\n=== RACCOLTE PRINCIPALI ===');
const raccoltePrincipali = db.prepare('SELECT * FROM raccolte WHERE id_raccolta_padre IS NULL').all();
console.log(raccoltePrincipali);

console.log('\n=== TUTTE LE RACCOLTE ===');
const tutteRaccolte = db.prepare('SELECT id, nome, id_raccolta_padre FROM raccolte ORDER BY id_raccolta_padre, id').all();
console.log(tutteRaccolte);

console.log('\n=== RICETTE_RACCOLTE (associazioni) ===');
const ricetteRaccolte = db.prepare('SELECT * FROM ricette_raccolte LIMIT 10').all();
console.log(ricetteRaccolte);

db.close();
