const Database = require('better-sqlite3');
const db = new Database('./database.sqlite');

// Trova l'ID della ricetta "Pasta al forno"
const ricetta = db.prepare(`
  SELECT id, titolo FROM ricette WHERE titolo = 'Pasta al forno'
`).get();

if (!ricetta) {
  console.log('❌ Ricetta "Pasta al forno" non trovata');
  db.close();
  process.exit(1);
}

console.log(`Ricetta trovata: ${ricetta.titolo} (ID: ${ricetta.id})\n`);

// Conta i commenti prima dell'eliminazione
const countBefore = db.prepare(`
  SELECT COUNT(*) as count FROM commenti WHERE id_ricetta = ?
`).get(ricetta.id);

console.log(`Commenti da eliminare: ${countBefore.count}`);

if (countBefore.count === 0) {
  console.log('✓ Nessun commento da eliminare');
  db.close();
  process.exit(0);
}

// Elimina tutti i commenti dalla ricetta
const result = db.prepare(`
  DELETE FROM commenti WHERE id_ricetta = ?
`).run(ricetta.id);

console.log(`\n✓ Eliminati ${result.changes} commenti dalla ricetta "${ricetta.titolo}"`);

// Verifica finale
const countAfter = db.prepare(`
  SELECT COUNT(*) as count FROM commenti WHERE id_ricetta = ?
`).get(ricetta.id);

console.log(`Commenti rimasti: ${countAfter.count}`);

db.close();
