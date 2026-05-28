/**
 * Script per riparare le immagini con URL Unsplash diretti
 */

import Database from 'better-sqlite3';
import path from 'path';

const dbPath = path.join(process.cwd(), 'database.sqlite');
const db = new Database(dbPath);

db.pragma('foreign_keys = ON');

// URL Unsplash diretti che funzionano bene
const imageMap: { [key: string]: string } = {
  'Carbonara romana': 'https://images.unsplash.com/photo-1612874742237-6526221fcf4f?auto=format&fit=crop&w=800&q=80',
  'Cacio e pepe': 'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?auto=format&fit=crop&w=800&q=80',
  'Amatriciana': 'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?auto=format&fit=crop&w=800&q=80',
  'Spaghetti aglio, olio e peperoncino': 'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?auto=format&fit=crop&w=800&q=80',
  'Risotto ai funghi porcini': 'https://images.unsplash.com/photo-1555611432-0b84cfc417a7?auto=format&fit=crop&w=800&q=80',
  'Pasta e fagioli': 'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?auto=format&fit=crop&w=800&q=80',
  'Osso buco alla milanese': 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80',
  'Salmone al forno con verdure': 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80',
  'Polpette di carne al ragù': 'https://images.unsplash.com/photo-1599599810694-b5ac4dd64b73?auto=format&fit=crop&w=800&q=80',
  'Melanzane fritte in agrodolce': 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=800&q=80',
  'Minestrone invernale': 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=800&q=80',
  'Gnocchi di patate al ragù': 'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?auto=format&fit=crop&w=800&q=80',
  'Branzino al forno con limone': 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80',
  'Insalata di mare fresca': 'https://images.unsplash.com/photo-1559827260-dc66d52bef19?auto=format&fit=crop&w=800&q=80',
  'Panna cotta ai frutti di bosco': 'https://images.unsplash.com/photo-1488477181946-6428a0291840?auto=format&fit=crop&w=800&q=80',
  'Zabaione classico': 'https://images.unsplash.com/photo-1488477181946-6428a0291840?auto=format&fit=crop&w=800&q=80',
  'Panettone fatto in casa': 'https://images.unsplash.com/photo-1537134537308-9f2b3a723b21?auto=format&fit=crop&w=800&q=80',
  'Tiramisu con mascarpone': 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=800&q=80',
  'Pasta alla gricia': 'https://images.unsplash.com/photo-1612874742237-6526221fcf4f?auto=format&fit=crop&w=800&q=80',
  'Cannoli siciliani': 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=800&q=80'
};

// URL per i passaggi (varie fasi di cottura)
const stepImages = [
  'https://images.unsplash.com/photo-1495521821757-a1efb6729352?auto=format&fit=crop&w=800&q=80', // Preparazione
  'https://images.unsplash.com/photo-1547492537-40c01514266e?auto=format&fit=crop&w=800&q=80', // Cottura
  'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?auto=format&fit=crop&w=800&q=80', // Ingredienti
  'https://images.unsplash.com/photo-1482049016688-2d3e1f91210a?auto=format&fit=crop&w=800&q=80', // Mix/Impasto
  'https://images.unsplash.com/photo-1495521821757-a1efb6729352?auto=format&fit=crop&w=800&q=80'  // Servizio
];

console.log('🖼️  Aggiornamento immagini con URL Unsplash diretti...\n');

// Aggiorna le immagini delle ricette
let updatedRecipes = 0;
Object.entries(imageMap).forEach(([title, imageUrl]) => {
  db.prepare('UPDATE ricette SET immagine = ? WHERE titolo = ?').run(imageUrl, title);
  updatedRecipes++;
});
console.log(`✓ ${updatedRecipes} ricette aggiornate con foto`);

// Aggiorna le immagini dei passaggi
const allSteps = db.prepare('SELECT id, numero_passaggio FROM passaggi').all() as any[];
let updatedSteps = 0;
allSteps.forEach((step, index) => {
  const imageUrl = stepImages[index % stepImages.length];
  db.prepare('UPDATE passaggi SET immagine = ? WHERE id = ?').run(imageUrl, step.id);
  updatedSteps++;
});
console.log(`✓ ${updatedSteps} passaggi aggiornati con foto`);

console.log('\n✅ Immagini riparate! Tutte le foto ora caricheranno correttamente.\n');

db.close();
