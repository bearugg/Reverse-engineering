/**
 * Script per riparare TUTTE le immagini con URL Unsplash funzionanti
 */

import Database from 'better-sqlite3';
import path from 'path';

const dbPath = path.join(process.cwd(), 'database.sqlite');
const db = new Database(dbPath);

// Immagini Unsplash per ogni tipo di piatto
const images = {
  pasta: 'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?auto=format&fit=crop&w=800&q=80',
  carbonara: 'https://images.unsplash.com/photo-1612874742237-6526221fcf4f?auto=format&fit=crop&w=800&q=80',
  risotto: 'https://images.unsplash.com/photo-1633964913295-ceb43826e7c9?auto=format&fit=crop&w=800&q=80',
  carne: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80',
  pesce: 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&w=800&q=80',
  verdure: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=800&q=80',
  dolce: 'https://images.unsplash.com/photo-1488477181946-6428a0291840?auto=format&fit=crop&w=800&q=80',
  tiramisu: 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=800&q=80',
  cannoli: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=800&q=80',
  zuppa: 'https://images.unsplash.com/photo-1547592166-23ac45744acd?auto=format&fit=crop&w=800&q=80',
  gnocchi: 'https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=800&q=80',
  polpette: 'https://images.unsplash.com/photo-1529042410759-befb1204b468?auto=format&fit=crop&w=800&q=80',
  panettone: 'https://images.unsplash.com/photo-1509365465985-25d11c17e812?auto=format&fit=crop&w=800&q=80',
  antipasto: 'https://images.unsplash.com/photo-1541529086526-db283c563270?auto=format&fit=crop&w=800&q=80',
  lasagne: 'https://images.unsplash.com/photo-1574894709920-11b28e7367e3?auto=format&fit=crop&w=800&q=80',
  pollo: 'https://images.unsplash.com/photo-1598103442097-8b74394b95c6?auto=format&fit=crop&w=800&q=80',
  melanzane: 'https://images.unsplash.com/photo-1572453800999-e8d2d1589b7c?auto=format&fit=crop&w=800&q=80',
  default: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=800&q=80'
};

// Mappa ricette specifiche con immagini appropriate
const recipeImages: { [key: number]: string } = {
  1: images.pasta,        // Pasta alla norma
  3: images.antipasto,    // Bruschette
  4: images.pasta,        // Pasta al forno
  6: images.lasagne,      // Lasagne
  7: images.pollo,        // Pollo arrosto
  8: images.melanzane,    // Parmigiana
  9: images.carbonara,    // Carbonara
  10: images.pasta,       // Cacio e pepe
  11: images.pasta,       // Amatriciana
  12: images.pasta,       // Aglio olio
  13: images.risotto,     // Risotto funghi
  14: images.zuppa,       // Pasta e fagioli
  15: images.carne,       // Osso buco
  16: images.pesce,       // Salmone
  17: images.polpette,    // Polpette
  18: images.melanzane,   // Melanzane agrodolce
  19: images.zuppa,       // Minestrone
  20: images.gnocchi,     // Gnocchi
  21: images.pesce,       // Branzino
  22: images.pesce,       // Insalata mare
  23: images.dolce,       // Panna cotta
  24: images.dolce,       // Zabaione
  25: images.panettone,   // Panettone
  26: images.tiramisu,    // Tiramisu
  27: images.carbonara,   // Gricia
  28: images.cannoli      // Cannoli
};

console.log('🖼️  Aggiornamento TUTTE le immagini...\n');

// Aggiorna tutte le ricette
let count = 0;
Object.entries(recipeImages).forEach(([id, imageUrl]) => {
  const result = db.prepare('UPDATE ricette SET immagine = ? WHERE id = ?').run(imageUrl, parseInt(id));
  if (result.changes > 0) {
    count++;
    console.log(`  ✓ Ricetta ID ${id} aggiornata`);
  }
});

// Aggiorna anche i passaggi con immagini rotte
const stepImages = [
  'https://images.unsplash.com/photo-1495521821757-a1efb6729352?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1547592166-23ac45744acd?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1482049016688-2d3e1f91210a?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?auto=format&fit=crop&w=800&q=80'
];

// Aggiorna passaggi che hanno immagini base64 o rotte
const brokenSteps = db.prepare(`
  SELECT id, numero_passaggio FROM passaggi 
  WHERE immagine IS NULL 
     OR immagine LIKE 'data:%' 
     OR immagine LIKE 'https://bit.ly%'
`).all() as any[];

brokenSteps.forEach((step, idx) => {
  const img = stepImages[idx % stepImages.length];
  db.prepare('UPDATE passaggi SET immagine = ? WHERE id = ?').run(img, step.id);
});

console.log(`\n✓ ${count} ricette aggiornate`);
console.log(`✓ ${brokenSteps.length} passaggi riparati`);
console.log('\n✅ Tutte le immagini ora funzioneranno!\n');

db.close();
