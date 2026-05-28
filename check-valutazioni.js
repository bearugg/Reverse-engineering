/**
 * Script per verificare la struttura della tabella valutazioni
 */

const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.join(process.cwd(), 'database.sqlite');
const db = new Database(dbPath);

console.log('=== STRUTTURA TABELLA VALUTAZIONI ===');
const columns = db.pragma('table_info(valutazioni)');
console.log(columns);

console.log('\n=== VALUTAZIONI ESISTENTI ===');
const valutazioni = db.prepare('SELECT * FROM valutazioni').all();
console.log(valutazioni.length > 0 ? valutazioni : 'Nessuna valutazione presente');

db.close();
