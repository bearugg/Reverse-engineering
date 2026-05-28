const Database = require('better-sqlite3');
const db = new Database('./database.sqlite');

const commenti = db.prepare(`
  SELECT 
    c.id, 
    c.testo, 
    c.nome_utente, 
    c.created_at, 
    r.titolo as ricetta,
    c.id_ricetta
  FROM commenti c 
  LEFT JOIN ricette r ON c.id_ricetta = r.id 
  ORDER BY c.created_at DESC
`).all();

console.log('=== COMMENTI SUL SITO ===\n');
console.log(`Totale commenti: ${commenti.length}\n`);

if (commenti.length === 0) {
  console.log('Nessun commento presente nel database.');
} else {
  commenti.forEach((c, i) => {
    console.log(`${i + 1}. [ID: ${c.id}] ${c.nome_utente}`);
    console.log(`   Ricetta: ${c.ricetta || 'N/A'} (ID: ${c.id_ricetta})`);
    console.log(`   Testo: "${c.testo}"`);
    console.log(`   Data: ${new Date(c.created_at).toLocaleString('it-IT')}`);
    console.log('');
  });
}

db.close();
