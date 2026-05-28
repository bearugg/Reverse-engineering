/**
 * Script per popolare il database con ricette realistiche
 * Esegui con: npx tsx scripts/populate-recipes.ts
 */

import Database from 'better-sqlite3';
import path from 'path';

const dbPath = path.join(process.cwd(), 'database.sqlite');
const db = new Database(dbPath);

// Abilita le foreign keys
db.pragma('foreign_keys = ON');

// Ricette realistiche con immagini da Unsplash
const recipes = [
  {
    titolo: 'Bruschette al pomodoro, basilico e aglio',
    descrizione: 'Le classiche bruschette italiane con pomodorini freschi, basilico profumato e aglio. Perfette come antipasto o aperitivo.',
    presentazione: 'Un grande classico della cucina italiana, semplice ma irresistibile. Il segreto sta nella qualità degli ingredienti: pane casereccio, pomodori maturi e basilico fresco.',
    id_categoria: 1, // Antipasti
    difficolta: 'facile',
    porzioni: 4,
    tempo_preparazione: 15,
    tempo_cottura: 5,
    tempo_riposo: 0,
    autore: 'Benedetta Rossi',
    immagine: 'https://images.unsplash.com/photo-1572695157366-5e585ab2b69f?w=800&q=80',
    numero_ingredienti: 6,
    ingredienti: [
      { nome: 'Pane casereccio', quantita: 8, unita_misura: 'fette' },
      { nome: 'Pomodorini', quantita: 400, unita_misura: 'g' },
      { nome: 'Basilico fresco', quantita: 1, unita_misura: 'mazzetto' },
      { nome: 'Aglio', quantita: 2, unita_misura: 'spicchi' },
      { nome: 'Olio extravergine d\'oliva', quantita: 4, unita_misura: 'cucchiai' },
      { nome: 'Sale', quantita: null, unita_misura: 'q.b.' }
    ],
    passaggi: [
      { numero: 1, descrizione: 'Lavate i pomodorini e tagliateli a cubetti piccoli. Metteteli in una ciotola con sale, olio e basilico spezzettato.', tempo_minuti: 5 },
      { numero: 2, descrizione: 'Tagliate il pane a fette di circa 1,5 cm e tostatelo in forno o su una piastra fino a doratura.', tempo_minuti: 5 },
      { numero: 3, descrizione: 'Strofinate l\'aglio sulle fette di pane ancora calde, poi conditele con un filo d\'olio.', tempo_minuti: 2 },
      { numero: 4, descrizione: 'Distribuite il condimento di pomodoro sulle bruschette e servite subito.', tempo_minuti: 3 }
    ]
  },
  {
    titolo: 'Pasta al forno con ragù e besciamella',
    descrizione: 'Pasta al forno cremosa e filante, con ragù di carne fatto in casa e besciamella vellutata. Un primo piatto della domenica che conquista tutti.',
    presentazione: 'Un classico della cucina italiana che non passa mai di moda. Perfetta per i pranzi in famiglia, questa pasta al forno è ricca, saporita e irresistibile.',
    id_categoria: 2, // Primi piatti
    difficolta: 'media',
    porzioni: 6,
    tempo_preparazione: 30,
    tempo_cottura: 90,
    tempo_riposo: 10,
    autore: 'Benedetta Rossi',
    immagine: 'https://images.unsplash.com/photo-1555617981-dac3880eac6e?w=800&q=80',
    numero_ingredienti: 12,
    ingredienti: [
      { nome: 'Rigatoni', quantita: 500, unita_misura: 'g' },
      { nome: 'Carne macinata', quantita: 400, unita_misura: 'g' },
      { nome: 'Passata di pomodoro', quantita: 700, unita_misura: 'ml' },
      { nome: 'Latte', quantita: 500, unita_misura: 'ml' },
      { nome: 'Farina', quantita: 50, unita_misura: 'g' },
      { nome: 'Burro', quantita: 50, unita_misura: 'g' },
      { nome: 'Parmigiano grattugiato', quantita: 150, unita_misura: 'g' },
      { nome: 'Mozzarella', quantita: 200, unita_misura: 'g' },
      { nome: 'Cipolla', quantita: 1, unita_misura: 'pezzo' },
      { nome: 'Vino rosso', quantita: 100, unita_misura: 'ml' },
      { nome: 'Olio extravergine d\'oliva', quantita: 3, unita_misura: 'cucchiai' },
      { nome: 'Sale e pepe', quantita: null, unita_misura: 'q.b.' }
    ],
    passaggi: [
      { numero: 1, descrizione: 'Preparate il ragù: soffriggete la cipolla tritata, aggiungete la carne e fatela rosolare. Sfumate con il vino e unite la passata. Cuocete per 1 ora.', tempo_minuti: 70 },
      { numero: 2, descrizione: 'Preparate la besciamella: sciogliete il burro, aggiungete la farina e mescolate. Unite il latte poco alla volta e cuocete fino a densità cremosa.', tempo_minuti: 15 },
      { numero: 3, descrizione: 'Cuocete la pasta per metà del tempo indicato, scolatela e conditela con il ragù, la besciamella e metà del parmigiano.', tempo_minuti: 10 },
      { numero: 4, descrizione: 'Versate in una teglia, coprite con mozzarella a cubetti e parmigiano. Infornate a 180°C per 30 minuti fino a gratinatura dorata.', tempo_minuti: 30 }
    ]
  },
  {
    titolo: 'Tiramisù classico',
    descrizione: 'Il dolce italiano più famoso al mondo: savoiardi inzuppati nel caffè, crema al mascarpone e cacao amaro. Semplicemente irresistibile.',
    presentazione: 'Il tiramisù perfetto ha bisogno di pochi ingredienti ma di ottima qualità. Mascarpone fresco, uova fresche e caffè forte sono la base di questo dessert iconico.',
    id_categoria: 3, // Dolci
    difficolta: 'facile',
    porzioni: 8,
    tempo_preparazione: 30,
    tempo_cottura: 0,
    tempo_riposo: 240,
    autore: 'Benedetta Rossi',
    immagine: 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=800&q=80',
    numero_ingredienti: 6,
    ingredienti: [
      { nome: 'Mascarpone', quantita: 500, unita_misura: 'g' },
      { nome: 'Uova', quantita: 4, unita_misura: 'pezzi' },
      { nome: 'Zucchero', quantita: 100, unita_misura: 'g' },
      { nome: 'Savoiardi', quantita: 300, unita_misura: 'g' },
      { nome: 'Caffè', quantita: 300, unita_misura: 'ml' },
      { nome: 'Cacao amaro', quantita: 30, unita_misura: 'g' }
    ],
    passaggi: [
      { numero: 1, descrizione: 'Separate i tuorli dagli albumi. Montate i tuorli con lo zucchero fino a crema chiara e spumosa.', tempo_minuti: 10 },
      { numero: 2, descrizione: 'Aggiungete il mascarpone ai tuorli montati e mescolate delicatamente. Montate gli albumi a neve e incorporateli alla crema.', tempo_minuti: 10 },
      { numero: 3, descrizione: 'Preparate il caffè e fatelo raffreddare. Inzuppate velocemente i savoiardi e disponeteli sul fondo di una pirofila.', tempo_minuti: 5 },
      { numero: 4, descrizione: 'Coprite con uno strato di crema, create un altro strato di savoiardi e crema. Spolverizzate con cacao e lasciate riposare in frigo per 4 ore.', tempo_minuti: 5 }
    ]
  },
  {
    titolo: 'Lasagne alla bolognese',
    descrizione: 'Le lasagne perfette con ragù bolognese tradizionale, besciamella cremosa e tanto parmigiano. Un primo piatto domenicale che fa sempre festa.',
    presentazione: 'Lasagne stratificate con cura, ogni strato un\'esplosione di sapore. Il ragù deve cuocere lentamente per ore, la besciamella deve essere vellutata.',
    id_categoria: 2, // Primi piatti
    difficolta: 'media',
    porzioni: 8,
    tempo_preparazione: 40,
    tempo_cottura: 180,
    tempo_riposo: 10,
    autore: 'Benedetta Rossi',
    immagine: 'https://images.unsplash.com/photo-1574894709920-11b28e7367e3?w=800&q=80',
    numero_ingredienti: 14,
    ingredienti: [
      { nome: 'Sfoglie per lasagne', quantita: 250, unita_misura: 'g' },
      { nome: 'Carne macinata mista', quantita: 500, unita_misura: 'g' },
      { nome: 'Passata di pomodoro', quantita: 500, unita_misura: 'ml' },
      { nome: 'Latte intero', quantita: 1, unita_misura: 'l' },
      { nome: 'Farina', quantita: 80, unita_misura: 'g' },
      { nome: 'Burro', quantita: 80, unita_misura: 'g' },
      { nome: 'Parmigiano grattugiato', quantita: 200, unita_misura: 'g' },
      { nome: 'Cipolla', quantita: 1, unita_misura: 'pezzo' },
      { nome: 'Carota', quantita: 1, unita_misura: 'pezzo' },
      { nome: 'Sedano', quantita: 1, unita_misura: 'costa' },
      { nome: 'Vino rosso', quantita: 150, unita_misura: 'ml' },
      { nome: 'Concentrato di pomodoro', quantita: 2, unita_misura: 'cucchiai' },
      { nome: 'Olio extravergine d\'oliva', quantita: 4, unita_misura: 'cucchiai' },
      { nome: 'Sale, pepe, noce moscata', quantita: null, unita_misura: 'q.b.' }
    ],
    passaggi: [
      { numero: 1, descrizione: 'Preparate il ragù: soffriggete cipolla, carota e sedano tritati. Aggiungete la carne, fatela rosolare, sfumate con il vino e unite passata e concentrato. Cuocete per 2 ore a fuoco dolce.', tempo_minuti: 130 },
      { numero: 2, descrizione: 'Preparate la besciamella: fate un roux con burro e farina, unite il latte gradualmente mescolando. Cuocete fino a densità cremosa, aggiustate con sale e noce moscata.', tempo_minuti: 20 },
      { numero: 3, descrizione: 'Lessate le sfoglie in acqua bollente salata per 2 minuti se fresche, seguite le istruzioni se secche. Scolatele e stendetele su canovacci umidi.', tempo_minuti: 10 },
      { numero: 4, descrizione: 'Assemblate: in una teglia imburrata alternate strati di sfoglie, ragù, besciamella e parmigiano. Terminate con besciamella e parmigiano abbondante.', tempo_minuti: 15 },
      { numero: 5, descrizione: 'Infornate a 180°C per 40 minuti fino a doratura perfetta. Lasciate riposare 10 minuti prima di servire.', tempo_minuti: 40 }
    ]
  },
  {
    titolo: 'Pollo arrosto con patate',
    descrizione: 'Pollo intero arrosto croccante fuori e succoso dentro, accompagnato da patate dorate al forno. Un secondo piatto della tradizione.',
    presentazione: 'Il pollo arrosto della domenica, profumato di rosmarino e aglio, con le patate che si impregnano dei suoi succhi di cottura. Semplicità e bontà.',
    id_categoria: 4, // Secondi piatti
    difficolta: 'facile',
    porzioni: 4,
    tempo_preparazione: 20,
    tempo_cottura: 90,
    tempo_riposo: 10,
    autore: 'Benedetta Rossi',
    immagine: 'https://images.unsplash.com/photo-1598103442097-8b74394b95c6?w=800&q=80',
    numero_ingredienti: 7,
    ingredienti: [
      { nome: 'Pollo intero', quantita: 1.5, unita_misura: 'kg' },
      { nome: 'Patate', quantita: 800, unita_misura: 'g' },
      { nome: 'Rosmarino fresco', quantita: 3, unita_misura: 'rametti' },
      { nome: 'Aglio', quantita: 4, unita_misura: 'spicchi' },
      { nome: 'Limone', quantita: 1, unita_misura: 'pezzo' },
      { nome: 'Olio extravergine d\'oliva', quantita: 6, unita_misura: 'cucchiai' },
      { nome: 'Sale e pepe', quantita: null, unita_misura: 'q.b.' }
    ],
    passaggi: [
      { numero: 1, descrizione: 'Lavate e asciugate il pollo. Salatelo e pepatelo dentro e fuori. Inserite nella cavità rosmarino, aglio e mezzo limone.', tempo_minuti: 10 },
      { numero: 2, descrizione: 'Pelate le patate, tagliatele a spicchi e conditele con olio, sale, pepe e rosmarino. Disponetele in una teglia.', tempo_minuti: 10 },
      { numero: 3, descrizione: 'Adagiate il pollo sulle patate, irroratelo con olio e succo di limone. Infornate a 200°C.', tempo_minuti: 5 },
      { numero: 4, descrizione: 'Cuocete per 90 minuti, girando il pollo a metà cottura e bagnandolo con i suoi succhi. Le patate devono essere dorate.', tempo_minuti: 90 },
      { numero: 5, descrizione: 'Fate riposare il pollo 10 minuti prima di tagliarlo. Servite con le patate croccanti.', tempo_minuti: 10 }
    ]
  },
  {
    titolo: 'Parmigiana di melanzane',
    descrizione: 'Melanzane fritte stratificate con pomodoro, mozzarella e parmigiano. Un piatto unico vegetariano ricco e saporito della tradizione del Sud.',
    presentazione: 'La parmigiana è un trionfo di sapori mediterranei. Melanzane morbide, sugo profumato e formaggi filanti si fondono in un\'armonia perfetta.',
    id_categoria: 5, // Piatti unici
    difficolta: 'media',
    porzioni: 6,
    tempo_preparazione: 45,
    tempo_cottura: 60,
    tempo_riposo: 15,
    autore: 'Benedetta Rossi',
    immagine: 'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?w=800&q=80',
    numero_ingredienti: 9,
    ingredienti: [
      { nome: 'Melanzane', quantita: 1.2, unita_misura: 'kg' },
      { nome: 'Passata di pomodoro', quantita: 700, unita_misura: 'ml' },
      { nome: 'Mozzarella', quantita: 400, unita_misura: 'g' },
      { nome: 'Parmigiano grattugiato', quantita: 150, unita_misura: 'g' },
      { nome: 'Basilico fresco', quantita: 20, unita_misura: 'foglie' },
      { nome: 'Aglio', quantita: 2, unita_misura: 'spicchi' },
      { nome: 'Olio per friggere', quantita: 500, unita_misura: 'ml' },
      { nome: 'Olio extravergine d\'oliva', quantita: 4, unita_misura: 'cucchiai' },
      { nome: 'Sale', quantita: null, unita_misura: 'q.b.' }
    ],
    passaggi: [
      { numero: 1, descrizione: 'Lavate le melanzane, tagliatele a fette di 5mm, salatele e lasciatele spurgare per 30 minuti. Asciugatele bene.', tempo_minuti: 35 },
      { numero: 2, descrizione: 'Friggete le melanzane in olio caldo finché sono dorate. Scolatele su carta assorbente.', tempo_minuti: 30 },
      { numero: 3, descrizione: 'Preparate il sugo: soffriggete l\'aglio in olio, unite la passata, sale, basilico e cuocete 20 minuti.', tempo_minuti: 25 },
      { numero: 4, descrizione: 'In una teglia, alternate strati di melanzane, sugo, mozzarella a cubetti, parmigiano e basilico fino a esaurimento ingredienti.', tempo_minuti: 15 },
      { numero: 5, descrizione: 'Infornate a 180°C per 35-40 minuti fino a gratinatura dorata. Lasciate riposare 15 minuti prima di servire.', tempo_minuti: 40 }
    ]
  }
];

console.log('🚀 Inizio popolamento database...\n');

// Assicurati che esistano le categorie
const categorie = [
  { id: 1, nome: 'Antipasti', descrizione: 'Antipasti e stuzzichini' },
  { id: 2, nome: 'Primi piatti', descrizione: 'Pasta, riso e zuppe' },
  { id: 3, nome: 'Dolci', descrizione: 'Torte, biscotti e dessert' },
  { id: 4, nome: 'Secondi piatti', descrizione: 'Carne, pesce e altro' },
  { id: 5, nome: 'Piatti unici', descrizione: 'Piatti completi' }
];

// Inserisci categorie se non esistono
console.log('📁 Verifica categorie...');
categorie.forEach(cat => {
  const exists = db.prepare('SELECT id FROM categorie WHERE id = ?').get(cat.id);
  if (!exists) {
    db.prepare('INSERT INTO categorie (id, nome, descrizione) VALUES (?, ?, ?)').run(cat.id, cat.nome, cat.descrizione);
    console.log(`  ✓ Categoria "${cat.nome}" creata`);
  } else {
    console.log(`  • Categoria "${cat.nome}" già esistente`);
  }
});

console.log('\n🍝 Inserimento ricette...\n');

// Inserisci le ricette
recipes.forEach((recipe, index) => {
  try {
    // Verifica se la ricetta esiste già
    const exists = db.prepare('SELECT id FROM ricette WHERE titolo = ?').get(recipe.titolo);
    
    if (exists) {
      console.log(`  ⚠️  "${recipe.titolo}" già presente, salto...`);
      return;
    }

    // Inserisci la ricetta
    const result = db.prepare(`
      INSERT INTO ricette (
        titolo, descrizione, presentazione, id_categoria, 
        difficolta, porzioni, tempo_preparazione, tempo_cottura, 
        tempo_riposo, autore, immagine, numero_ingredienti
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      recipe.titolo,
      recipe.descrizione,
      recipe.presentazione,
      recipe.id_categoria,
      recipe.difficolta,
      recipe.porzioni,
      recipe.tempo_preparazione,
      recipe.tempo_cottura,
      recipe.tempo_riposo,
      recipe.autore,
      recipe.immagine,
      recipe.numero_ingredienti
    );

    const ricettaId = result.lastInsertRowid as number;
    console.log(`  ✓ Ricetta ${index + 1}/6: "${recipe.titolo}" (ID: ${ricettaId})`);

    // Inserisci ingredienti
    recipe.ingredienti.forEach((ing) => {
      db.prepare(`
        INSERT INTO ingredienti (id_ricetta, nome, quantita, unita_misura)
        VALUES (?, ?, ?, ?)
      `).run(ricettaId, ing.nome, ing.quantita, ing.unita_misura);
    });
    console.log(`    → ${recipe.ingredienti.length} ingredienti inseriti`);

    // Inserisci passaggi
    recipe.passaggi.forEach((step) => {
      db.prepare(`
        INSERT INTO passaggi (id_ricetta, numero_passaggio, descrizione, tempo_minuti)
        VALUES (?, ?, ?, ?)
      `).run(ricettaId, step.numero, step.descrizione, step.tempo_minuti);
    });
    console.log(`    → ${recipe.passaggi.length} passaggi inseriti`);
    console.log('');

  } catch (error) {
    console.error(`  ❌ Errore con "${recipe.titolo}":`, error);
  }
});

// Statistiche finali
const totalRecipes = db.prepare('SELECT COUNT(*) as count FROM ricette').get() as { count: number };
const totalIngredients = db.prepare('SELECT COUNT(*) as count FROM ingredienti').get() as { count: number };
const totalSteps = db.prepare('SELECT COUNT(*) as count FROM passaggi').get() as { count: number };

console.log('\n✅ Popolamento completato!\n');
console.log('📊 Statistiche database:');
console.log(`   • Ricette totali: ${totalRecipes.count}`);
console.log(`   • Ingredienti totali: ${totalIngredients.count}`);
console.log(`   • Passaggi totali: ${totalSteps.count}`);
console.log('\n🎉 Database pronto per l\'uso!\n');

db.close();
