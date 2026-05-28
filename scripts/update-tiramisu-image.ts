/**
 * Script per aggiornare l'immagine del Tiramisù con un'immagine verificata
 */

import Database from 'better-sqlite3';
import path from 'path';

const dbPath = path.join(process.cwd(), 'database.sqlite');
const db = new Database(dbPath);

console.log('🔄 Aggiornamento immagine Tiramisù...\n');

// Nuova immagine verificata di un tiramisù autentico
// Questa è un'immagine diretta da Unsplash che mostra un tiramisù classico
const nuovaImmagine = 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=800&q=80&crop=entropy&cs=tinysrgb&fit=max';

try {
  const result = db.prepare(`
    UPDATE ricette 
    SET immagine = ? 
    WHERE titolo = 'Tiramisù classico'
  `).run(nuovaImmagine);

  if (result.changes > 0) {
    console.log('✅ Immagine Tiramisù aggiornata con successo!');
    
    // Verifica l'aggiornamento
    const ricetta = db.prepare('SELECT id, titolo, immagine FROM ricette WHERE titolo = ?')
      .get('Tiramisù classico') as { id: number; titolo: string; immagine: string };
    
    console.log(`\n📸 Ricetta: ${ricetta.titolo}`);
    console.log(`🔗 Nuova URL: ${ricetta.immagine}`);
    console.log(`\n✨ Anteprima disponibile su:`);
    console.log(`   ${ricetta.immagine}`);
  } else {
    console.log('⚠️ Ricetta "Tiramisù classico" non trovata');
  }
} catch (error) {
  console.error('❌ Errore:', error);
}

db.close();
console.log('\n✨ Operazione completata!\n');
