/**
 * Script per aggiungere le 2 ricette mancanti
 */

import Database from 'better-sqlite3';
import path from 'path';

const dbPath = path.join(process.cwd(), 'database.sqlite');
const db = new Database(dbPath);

db.pragma('foreign_keys = ON');

const recipes = [
  {
    titolo: 'Pasta alla gricia',
    descrizione: 'La ricetta madre della carbonara: spaghetti con guanciale e pecorino. Il piatto più autentico della cucina romana.',
    presentazione: 'La gricia è il nonno della carbonara, secondo la tradizione romana. Più essenziale, ma altrettanto sapora e perfetta.',
    id_categoria: 2,
    difficolta: 'media',
    porzioni: 4,
    tempo_preparazione: 10,
    tempo_cottura: 15,
    tempo_riposo: 0,
    autore: 'Ricette tradizionali',
    immagine: 'https://bit.ly/3RJZHPa',
    numero_ingredienti: 5,
    ingredienti: [
      { nome: 'Spaghetti', quantita: 400, unita_misura: 'g' },
      { nome: 'Guanciale', quantita: 200, unita_misura: 'g' },
      { nome: 'Pecorino romano', quantita: 150, unita_misura: 'g' },
      { nome: 'Pepe nero', quantita: 2, unita_misura: 'cucchiai' },
      { nome: 'Sale', quantita: null, unita_misura: 'q.b.' }
    ],
    passaggi: [
      { numero: 1, descrizione: 'Tagliate il guanciale a cubetti e fatelo rosolare in una padella fino a renderlo croccante.', tempo_minuti: 8, immagine: 'https://bit.ly/49QKvNz' },
      { numero: 2, descrizione: 'Tostate il pepe nero in una padella piccola per 1-2 minuti, aggiungete il guanciale.', tempo_minuti: 3, immagine: 'https://bit.ly/3SCGH3q' },
      { numero: 3, descrizione: 'Lessate gli spaghetti in acqua salata e scolateli al dente, conservando acqua di cottura.', tempo_minuti: 10, immagine: 'https://bit.ly/3TSCQxP' },
      { numero: 4, descrizione: 'Versate gli spaghetti nel guanciale, aggiungete il pecorino e mantecate velocemente con l\'acqua di cottura.', tempo_minuti: 2, immagine: 'https://bit.ly/3RJZHPa' },
      { numero: 5, descrizione: 'Servite subito in piatti ben caldi con pepe nero fresco macinato.', tempo_minuti: 2, immagine: 'https://bit.ly/49QKvNz' }
    ]
  },
  {
    titolo: 'Cannoli siciliani',
    descrizione: 'I dolcetti siciliani per eccellenza: gusci croccanti ripieni di crema di ricotta con gocce di cioccolato. Irresistibili!',
    presentazione: 'I cannoli sono il simbolo della pasticceria siciliana. Croccanti fuori, cremosi dentro, con il perfetto equilibrio di zucchero e ricotta.',
    id_categoria: 3,
    difficolta: 'difficile',
    porzioni: 12,
    tempo_preparazione: 60,
    tempo_cottura: 30,
    tempo_riposo: 120,
    autore: 'Ricette tradizionali',
    immagine: 'https://bit.ly/3Jq9QXC',
    numero_ingredienti: 10,
    ingredienti: [
      { nome: 'Farina 00', quantita: 300, unita_misura: 'g' },
      { nome: 'Burro', quantita: 50, unita_misura: 'g' },
      { nome: 'Vino bianco', quantita: 80, unita_misura: 'ml' },
      { nome: 'Ricotta di pecora', quantita: 500, unita_misura: 'g' },
      { nome: 'Zucchero semolato', quantita: 250, unita_misura: 'g' },
      { nome: 'Gocce di cioccolato', quantita: 100, unita_misura: 'g' },
      { nome: 'Canditi', quantita: 50, unita_misura: 'g' },
      { nome: 'Cannella', quantita: 1, unita_misura: 'cucchiaino' },
      { nome: 'Olio per friggere', quantita: 500, unita_misura: 'ml' },
      { nome: 'Sale', quantita: null, unita_misura: 'q.b.' }
    ],
    passaggi: [
      { numero: 1, descrizione: 'Preparate l\'impasto: mescolate farina, burro, zucchero e sale. Aggiungete il vino poco alla volta. Impastate fino a ottenere un composto omogeneo.', tempo_minuti: 20, immagine: 'https://bit.ly/3Jq9QXC' },
      { numero: 2, descrizione: 'Lasciate riposare l\'impasto per 1 ora coperto. Stendete sottilmente e tagliate dischi da 10cm.', tempo_minuti: 70, immagine: 'https://bit.ly/49QKvNz' },
      { numero: 3, descrizione: 'Arrotolate i dischi attorno ai cannoli (tubi in metallo) e friggete in olio caldo fino a doratura croccante.', tempo_minuti: 25, immagine: 'https://bit.ly/3SCGH3q' },
      { numero: 4, descrizione: 'Preparate il ripieno: mescolate la ricotta con lo zucchero, aggiungete gocce di cioccolato, canditi e un pizzico di cannella.', tempo_minuti: 10, immagine: 'https://bit.ly/3TSCQxP' },
      { numero: 5, descrizione: 'Riempite i cannoli ancora caldi usando una sac à poche. Servite subito spolverati di zucchero a velo.', tempo_minuti: 10, immagine: 'https://bit.ly/3Jq9QXC' }
    ]
  }
];

console.log('🚀 Aggiunta ultimi 2 cannoli...\n');

recipes.forEach((recipe, index) => {
  try {
    const exists = db.prepare('SELECT id FROM ricette WHERE titolo = ?').get(recipe.titolo);
    
    if (exists) {
      console.log(`  ⚠️  "${recipe.titolo}" già presente`);
      return;
    }

    const result = db.prepare(`
      INSERT INTO ricette (
        titolo, descrizione, presentazione, id_categoria, 
        difficolta, porzioni, tempo_preparazione, tempo_cottura, 
        tempo_riposo, autore, immagine, numero_ingredienti
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      recipe.titolo, recipe.descrizione, recipe.presentazione, recipe.id_categoria,
      recipe.difficolta, recipe.porzioni, recipe.tempo_preparazione, recipe.tempo_cottura,
      recipe.tempo_riposo, recipe.autore, recipe.immagine, recipe.numero_ingredienti
    );

    const ricettaId = result.lastInsertRowid as number;
    console.log(`  ✓ "${recipe.titolo}" (ID: ${ricettaId})`);

    recipe.ingredienti.forEach((ing) => {
      db.prepare(`
        INSERT INTO ingredienti (id_ricetta, nome, quantita, unita_misura)
        VALUES (?, ?, ?, ?)
      `).run(ricettaId, ing.nome, ing.quantita, ing.unita_misura);
    });

    recipe.passaggi.forEach((step) => {
      db.prepare(`
        INSERT INTO passaggi (id_ricetta, numero_passaggio, descrizione, tempo_minuti, immagine)
        VALUES (?, ?, ?, ?, ?)
      `).run(ricettaId, step.numero, step.descrizione, step.tempo_minuti, step.immagine);
    });

  } catch (error) {
    console.error(`  ❌ Errore:`, error);
  }
});

const total = db.prepare('SELECT COUNT(*) as count FROM ricette').get() as { count: number };
console.log(`\n✅ Completato! Ricette totali: ${total.count}\n`);

db.close();
