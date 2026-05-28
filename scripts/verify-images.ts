/**
 * Script per verificare tutte le immagini e aggiungerle dove mancano
 */

import Database from 'better-sqlite3';
import path from 'path';

const dbPath = path.join(process.cwd(), 'database.sqlite');
const db = new Database(dbPath);

console.log('🖼️  Aggiunta immagini alle ricette...\n');

// Aggiorna specificamente le ricette problematiche
const updates = [
  {
    titolo: 'Pasta al forno con ragù e besciamella',
    immagine: 'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?w=800&h=600&fit=crop&q=80'
  },
  {
    titolo: 'Tiramisù classico',
    immagine: 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=800&h=600&fit=crop&q=80'
  }
];

try {
  updates.forEach(update => {
    const result = db.prepare('UPDATE ricette SET immagine = ? WHERE titolo = ?')
      .run(update.immagine, update.titolo);
    
    if (result.changes > 0) {
      console.log(`✅ ${update.titolo}`);
      console.log(`   URL: ${update.immagine}\n`);
    } else {
      console.log(`❌ ${update.titolo} - ricetta non trovata\n`);
    }
  });

  // Verifica finale
  const ricette = db.prepare('SELECT titolo, immagine FROM ricette').all() as Array<{
    titolo: string;
    immagine: string | null;
  }>;

  console.log('📋 Stato finale:\n');
  ricette.forEach(r => {
    const hasImg = r.immagine && r.immagine.startsWith('http');
    const icon = hasImg ? '✅' : '❌';
    console.log(`${icon} ${r.titolo}`);
    if (hasImg) {
      console.log(`   ${(r.immagine || '').substring(0, 70)}...`);
    }
  });

} catch (error) {
  console.error('❌ Errore:', error);
}

db.close();
console.log('\n✨ Completo!\n');
