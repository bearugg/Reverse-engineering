/**
 * Script per aggiornare l'immagine della Pasta al forno
 */

import Database from 'better-sqlite3';
import path from 'path';

const dbPath = path.join(process.cwd(), 'database.sqlite');
const db = new Database(dbPath);

console.log('🔄 Aggiornamento immagine Pasta al forno...\n');

// Nuova immagine corretta per la pasta al forno
const nuovaImmagine = 'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?w=800&q=80';

try {
  const result = db.prepare(`
    UPDATE ricette 
    SET immagine = ? 
    WHERE titolo = 'Pasta al forno con ragù e besciamella'
  `).run(nuovaImmagine);

  if (result.changes > 0) {
    console.log('✅ Immagine aggiornata con successo!');
    
    // Verifica l'aggiornamento
    const ricetta = db.prepare('SELECT titolo, immagine FROM ricette WHERE titolo = ?')
      .get('Pasta al forno con ragù e besciamella') as { titolo: string; immagine: string };
    
    console.log(`\n📸 Ricetta: ${ricetta.titolo}`);
    console.log(`🔗 Nuova immagine: ${ricetta.immagine}`);
  } else {
    console.log('⚠️ Ricetta non trovata');
  }
} catch (error) {
  console.error('❌ Errore:', error);
}

db.close();
console.log('\n✨ Operazione completata!\n');
