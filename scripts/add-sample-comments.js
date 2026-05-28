/**
 * Script per aggiungere commenti di esempio alle ricette
 * Utilizzare per testare la funzionalità dei commenti
 */

const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.join(__dirname, '..', 'database.sqlite');
const db = new Database(dbPath);

console.log('🔧 Aggiunta commenti di esempio...\n');

// Commenti di esempio
const commenti = [
  {
    id_ricetta: 1,
    id_utente: 1,
    nome_utente: 'Samantha',
    testo: 'E se non ho i pinoli? Posso fare senza?'
  },
  {
    id_ricetta: 1,
    id_utente: 1,
    nome_utente: 'Benedetta Rossi',
    testo: 'Ciao Samantha, puoi sostituire i pinoli con la frutta secca che preferisci 👍'
  },
  {
    id_ricetta: 1,
    id_utente: 1,
    nome_utente: 'a-boccabiancagmail-com',
    testo: 'quanti giorni si conserva in frigo il pesto?'
  },
  {
    id_ricetta: 1,
    id_utente: 1,
    nome_utente: 'Benedetta Rossi',
    testo: 'Ciao, puoi conservarlo in anticipo, mettilo dentro un barattolo sterilizzato con chiusura ermetica, rabbocca con olio d\'oliva e tienilo in frigorifero; in questo modo si mantiene per circa 2-3 giorni.'
  },
  {
    id_ricetta: 1,
    id_utente: 1,
    nome_utente: 'Marco',
    testo: 'Ricetta fantastica! L\'ho fatta per la mia famiglia e tutti ne hanno voluto il bis!'
  },
  {
    id_ricetta: 1,
    id_utente: 1,
    nome_utente: 'Laura',
    testo: 'Quanto tempo devo lasciarla in forno? La ricetta non specifica bene'
  },
  {
    id_ricetta: 1,
    id_utente: 1,
    nome_utente: 'Giuseppe',
    testo: 'Benedetta sei la migliore! Seguo sempre le tue ricette'
  }
];

try {
  const stmt = db.prepare(`
    INSERT INTO commenti (id_ricetta, id_utente, nome_utente, testo, created_at)
    VALUES (?, ?, ?, ?, datetime('now', '-' || ? || ' days'))
  `);

  commenti.forEach((commento, index) => {
    // Aggiungi commenti con date diverse (da 10 giorni fa a oggi)
    const daysAgo = Math.floor(Math.random() * 10);
    stmt.run(
      commento.id_ricetta,
      commento.id_utente,
      commento.nome_utente,
      commento.testo,
      daysAgo
    );
    console.log(`✓ Commento ${index + 1} aggiunto alla ricetta ${commento.id_ricetta}`);
  });

  console.log(`\n✅ ${commenti.length} commenti di esempio aggiunti con successo!`);
  
  // Mostra il conteggio dei commenti per ricetta
  const count = db.prepare(`
    SELECT id_ricetta, COUNT(*) as total
    FROM commenti
    GROUP BY id_ricetta
  `).all();

  console.log('\n📊 Riepilogo commenti per ricetta:');
  count.forEach(row => {
    console.log(`   Ricetta ${row.id_ricetta}: ${row.total} commenti`);
  });

} catch (error) {
  console.error('❌ Errore:', error.message);
}

db.close();
