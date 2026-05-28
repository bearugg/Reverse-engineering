/**
 * Script per correggere immagini non valide nel database
 * Rimuove data URI e sostituisce con URL HTTP/HTTPS validi
 */

import Database from 'better-sqlite3';
import path from 'path';

const dbPath = path.join(process.cwd(), 'database.sqlite');
const db = new Database(dbPath);

console.log('🔍 Verifica e correzione immagini non valide...\n');

// Immagini sostitutive affidabili da Unsplash
const validImages: { [key: string]: string } = {
  'Tiramisù classico': 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=800&h=600&fit=crop&q=80',
  'Bruschette al pomodoro, basilico e aglio': 'https://images.unsplash.com/photo-1572695157366-5e585ab2b69f?w=800&h=600&fit=crop&q=80',
  'Pasta al forno con ragù e besciamella': 'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?w=800&h=600&fit=crop&q=80',
  'Lasagne alla bolognese': 'https://images.unsplash.com/photo-1574894709920-11b28e7367e3?w=800&h=600&fit=crop&q=80',
  'Pollo arrosto con patate': 'https://images.unsplash.com/photo-1598103442097-8b74394b95c6?w=800&h=600&fit=crop&q=80',
  'Parmigiana di melanzane': 'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?w=800&h=600&fit=crop&q=80'
};

try {
  // Recupera tutte le ricette
  const ricette = db.prepare('SELECT id, titolo, immagine FROM ricette').all() as Array<{
    id: number;
    titolo: string;
    immagine: string | null;
  }>;

  console.log(`📋 Trovate ${ricette.length} ricette nel database\n`);

  let fixed = 0;
  let withDataUri = 0;

  ricette.forEach(ricetta => {
    const img = ricetta.immagine || '';
    
    // Controlla se è un data URI (data:image/...)
    if (img.startsWith('data:')) {
      withDataUri++;
      console.log(`⚠️  ${ricetta.titolo} - contiene data URI`);
      
      // Se esiste un'immagine valida per questa ricetta, usala
      if (validImages[ricetta.titolo]) {
        db.prepare('UPDATE ricette SET immagine = ? WHERE id = ?')
          .run(validImages[ricetta.titolo], ricetta.id);
        console.log(`   ✓ Corretto con: ${validImages[ricetta.titolo].substring(0, 50)}...`);
        fixed++;
      }
    } else if (!img || !img.trim() || !img.startsWith('http')) {
      console.log(`⚠️  ${ricetta.titolo} - immagine mancante o non valida`);
      
      // Se esiste un'immagine per questa ricetta, usala
      if (validImages[ricetta.titolo]) {
        db.prepare('UPDATE ricette SET immagine = ? WHERE id = ?')
          .run(validImages[ricetta.titolo], ricetta.id);
        console.log(`   ✓ Aggiunta immagine valida`);
        fixed++;
      }
    }
  });

  console.log(`\n✅ Risultati:`);
  console.log(`   • Data URI trovati: ${withDataUri}`);
  console.log(`   • Immagini corrette: ${fixed}`);

} catch (error) {
  console.error('❌ Errore:', error);
}

db.close();
console.log('\n✨ Operazione completata!\n');
