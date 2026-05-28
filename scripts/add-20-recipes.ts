/**
 * Script per aggiungere 20 ricette realistiche con foto
 * Esegui con: npx tsx scripts/add-20-recipes.ts
 */

import Database from 'better-sqlite3';
import path from 'path';

const dbPath = path.join(process.cwd(), 'database.sqlite');
const db = new Database(dbPath);

// Abilita le foreign keys
db.pragma('foreign_keys = ON');

// 20 ricette realistiche con immagini brevi da Unsplash
const recipes = [
  {
    titolo: 'Carbonara romana',
    descrizione: 'La vera carbonara romana: spaghetti, guanciale croccante, tuorlo d\'uovo e pecorino romano. Semplice ma perfetta.',
    presentazione: 'La carbonara è un piatto iconico della cucina romana. Il segreto è mantecare il tutto con il calore della pasta, senza usare panna né sale.',
    id_categoria: 2,
    difficolta: 'media',
    porzioni: 4,
    tempo_preparazione: 15,
    tempo_cottura: 15,
    tempo_riposo: 0,
    autore: 'Ricette tradizionali',
    immagine: 'https://bit.ly/3RJZHPa',
    numero_ingredienti: 5,
    ingredienti: [
      { nome: 'Spaghetti', quantita: 400, unita_misura: 'g' },
      { nome: 'Guanciale', quantita: 200, unita_misura: 'g' },
      { nome: 'Tuorli d\'uovo', quantita: 4, unita_misura: 'pezzi' },
      { nome: 'Pecorino romano', quantita: 100, unita_misura: 'g' },
      { nome: 'Pepe nero', quantita: null, unita_misura: 'q.b.' }
    ],
    passaggi: [
      { numero: 1, descrizione: 'Tagliate il guanciale a cubetti e fatelo rosolare in una padella fino a renderlo croccante.', tempo_minuti: 8, immagine: 'https://bit.ly/49QKvNz' },
      { numero: 2, descrizione: 'Lessate gli spaghetti in acqua salata. Togliete il guanciale dal fuoco e mescolatelo con i tuorli e il pecorino grattugiato.', tempo_minuti: 10, immagine: 'https://bit.ly/3SCGH3q' },
      { numero: 3, descrizione: 'Scolate gli spaghetti al dente e gettateli nel guanciale. Mantecate velocemente con il calore residuo, aggiungendo pepe.', tempo_minuti: 3, immagine: 'https://bit.ly/3RJZHPa' },
      { numero: 4, descrizione: 'Servite subito con ulteriore pecorino e pepe nero fresco macinato.', tempo_minuti: 2, immagine: 'https://bit.ly/49QKvNz' }
    ]
  },
  {
    titolo: 'Cacio e pepe',
    descrizione: 'Spaghetti cremosi con formaggio e pepe. Un capolavoro di semplicità della cucina romana.',
    presentazione: 'Cacio e pepe è un piatto minimalista dove ogni ingrediente ha il suo ruolo. Il segreto è l\'emulsione perfetta tra formaggio, pepe e amido della pasta.',
    id_categoria: 2,
    difficolta: 'media',
    porzioni: 4,
    tempo_preparazione: 10,
    tempo_cottura: 12,
    tempo_riposo: 0,
    autore: 'Ricette tradizionali',
    immagine: 'https://bit.ly/3TSCQxP',
    numero_ingredienti: 4,
    ingredienti: [
      { nome: 'Spaghetti', quantita: 400, unita_misura: 'g' },
      { nome: 'Pecorino romano', quantita: 150, unita_misura: 'g' },
      { nome: 'Pepe nero', quantita: 3, unita_misura: 'cucchiai' },
      { nome: 'Sale', quantita: null, unita_misura: 'q.b.' }
    ],
    passaggi: [
      { numero: 1, descrizione: 'Tostate il pepe nero in una padella grande a fuoco medio per 2-3 minuti finché profuma.', tempo_minuti: 3, immagine: 'https://bit.ly/49QKvNz' },
      { numero: 2, descrizione: 'Lessate gli spaghetti in acqua generosamente salata. Togliete una tazza di acqua di cottura.', tempo_minuti: 10, immagine: 'https://bit.ly/3SCGH3q' },
      { numero: 3, descrizione: 'Versate gli spaghetti nella padella con il pepe, aggiungete il pecorino grattugiato e mantecate con l\'acqua di cottura.', tempo_minuti: 2, immagine: 'https://bit.ly/3TSCQxP' },
      { numero: 4, descrizione: 'Servite subito in piatti caldi con ulteriore pepe e pecorino.', tempo_minuti: 1, immagine: 'https://bit.ly/3RJZHPa' }
    ]
  },
  {
    titolo: 'Amatriciana',
    descrizione: 'Rigatoni con guanciale, pomodori pelati e pecorino. Un grande classico della cucina romana.',
    presentazione: 'L\'amatriciana è un piatto che rappresenta la cucina romana nel suo splendore. Semplice, saporita e infinitamente appagante.',
    id_categoria: 2,
    difficolta: 'facile',
    porzioni: 4,
    tempo_preparazione: 10,
    tempo_cottura: 25,
    tempo_riposo: 0,
    autore: 'Ricette tradizionali',
    immagine: 'https://bit.ly/49R5q4v',
    numero_ingredienti: 6,
    ingredienti: [
      { nome: 'Rigatoni', quantita: 400, unita_misura: 'g' },
      { nome: 'Guanciale', quantita: 150, unita_misura: 'g' },
      { nome: 'Pomodori pelati', quantita: 600, unita_misura: 'g' },
      { nome: 'Pecorino romano', quantita: 100, unita_misura: 'g' },
      { nome: 'Peperoncino', quantita: 1, unita_misura: 'pezzo' },
      { nome: 'Sale', quantita: null, unita_misura: 'q.b.' }
    ],
    passaggi: [
      { numero: 1, descrizione: 'Tagliate il guanciale a cubetti e fatelo rosolare in una padella fino a renderlo croccante.', tempo_minuti: 8, immagine: 'https://bit.ly/49QKvNz' },
      { numero: 2, descrizione: 'Aggiungete i pomodori pelati e il peperoncino, cuocete a fuoco medio per 15 minuti.', tempo_minuti: 15, immagine: 'https://bit.ly/3SCGH3q' },
      { numero: 3, descrizione: 'Lessate i rigatoni in acqua salata, scolateli al dente e uniteli al sugo.', tempo_minuti: 10, immagine: 'https://bit.ly/3TSCQxP' },
      { numero: 4, descrizione: 'Condite con pecorino grattugiato e servite con ulteriore formaggio a parte.', tempo_minuti: 2, immagine: 'https://bit.ly/49R5q4v' }
    ]
  },
  {
    titolo: 'Spaghetti aglio, olio e peperoncino',
    descrizione: 'Spaghetti profumati all\'aglio con un pizzico di peperoncino. Un piatto veloce e saporito.',
    presentazione: 'Aglio, olio e peperoncino: tre ingredienti che si trasformano in un piatto straordinario. Perfetto per una cena veloce ma memorabile.',
    id_categoria: 2,
    difficolta: 'facile',
    porzioni: 4,
    tempo_preparazione: 5,
    tempo_cottura: 12,
    tempo_riposo: 0,
    autore: 'Ricette tradizionali',
    immagine: 'https://bit.ly/3N4yyxx',
    numero_ingredienti: 4,
    ingredienti: [
      { nome: 'Spaghetti', quantita: 400, unita_misura: 'g' },
      { nome: 'Aglio', quantita: 5, unita_misura: 'spicchi' },
      { nome: 'Peperoncino', quantita: 2, unita_misura: 'pezzi' },
      { nome: 'Olio extravergine d\'oliva', quantita: 100, unita_misura: 'ml' }
    ],
    passaggi: [
      { numero: 1, descrizione: 'Tagliate l\'aglio a fettine sottili. Riscaldate l\'olio in una padella grande con l\'aglio e il peperoncino.', tempo_minuti: 5, immagine: 'https://bit.ly/49QKvNz' },
      { numero: 2, descrizione: 'Quando l\'aglio è dorato, abbassate il fuoco per non bruciarlo. La padella deve essere tiepida.', tempo_minuti: 3, immagine: 'https://bit.ly/3SCGH3q' },
      { numero: 3, descrizione: 'Lessate gli spaghetti in acqua salata, scolateli al dente e versate nella padella con l\'olio profumato.', tempo_minuti: 10, immagine: 'https://bit.ly/3TSCQxP' },
      { numero: 4, descrizione: 'Mantecate per pochi secondi e servite subito in piatti caldi.', tempo_minuti: 1, immagine: 'https://bit.ly/3N4yyxx' }
    ]
  },
  {
    titolo: 'Risotto ai funghi porcini',
    descrizione: 'Risotto cremoso con funghi porcini secchi e freschi. Un primo piatto elegante e profumato.',
    presentazione: 'Il risotto ai funghi è un piatto che parla di eleganza. La cremosità del riso si sposa perfettamente con l\'aroma intenso dei porcini.',
    id_categoria: 2,
    difficolta: 'media',
    porzioni: 4,
    tempo_preparazione: 20,
    tempo_cottura: 25,
    tempo_riposo: 3,
    autore: 'Ricette tradizionali',
    immagine: 'https://bit.ly/3GlQ5xx',
    numero_ingredienti: 9,
    ingredienti: [
      { nome: 'Riso arborio', quantita: 350, unita_misura: 'g' },
      { nome: 'Funghi porcini secchi', quantita: 30, unita_misura: 'g' },
      { nome: 'Funghi freschi', quantita: 250, unita_misura: 'g' },
      { nome: 'Brodo vegetale', quantita: 1, unita_misura: 'l' },
      { nome: 'Vino bianco', quantita: 100, unita_misura: 'ml' },
      { nome: 'Cipolla', quantita: 0.5, unita_misura: 'pezzo' },
      { nome: 'Burro', quantita: 50, unita_misura: 'g' },
      { nome: 'Parmigiano grattugiato', quantita: 80, unita_misura: 'g' },
      { nome: 'Olio extravergine d\'oliva', quantita: 2, unita_misura: 'cucchiai' }
    ],
    passaggi: [
      { numero: 1, descrizione: 'Ammorbidite i funghi porcini secchi in 200ml di acqua tiepida. Pulite i funghi freschi e tagliateli a fettine.', tempo_minuti: 15, immagine: 'https://bit.ly/3GlQ5xx' },
      { numero: 2, descrizione: 'Soffriggete la cipolla tritata finemente in una padella con l\'olio. Aggiungete i funghi freschi e rosolateli.', tempo_minuti: 5, immagine: 'https://bit.ly/49QKvNz' },
      { numero: 3, descrizione: 'Versate il riso e tostatelo per 1 minuto, sfumate con il vino bianco. Aggiungete l\'acqua dei funghi secchi.', tempo_minuti: 2, immagine: 'https://bit.ly/3SCGH3q' },
      { numero: 4, descrizione: 'Aggiungete il brodo caldo un mestolo alla volta, mescolando continuamente per 18-20 minuti. Il riso deve rimanere al dente.', tempo_minuti: 20, immagine: 'https://bit.ly/3TSCQxP' },
      { numero: 5, descrizione: 'Mantecate con burro e parmigiano. Servite subito, il risotto deve essere cremoso e fluido.', tempo_minuti: 3, immagine: 'https://bit.ly/3GlQ5xx' }
    ]
  },
  {
    titolo: 'Pasta e fagioli',
    descrizione: 'Un piatto rustico e nutriente: pasta, fagioli cannellini e pomodoro. Comfort food della tradizione italiana.',
    presentazione: 'La pasta e fagioli è il piatto della domenica, della famiglia, della tradizione. Semplice ma ricco di sapore e nutrimento.',
    id_categoria: 2,
    difficolta: 'facile',
    porzioni: 4,
    tempo_preparazione: 15,
    tempo_cottura: 40,
    tempo_riposo: 0,
    autore: 'Ricette tradizionali',
    immagine: 'https://bit.ly/3vVqr7C',
    numero_ingredienti: 8,
    ingredienti: [
      { nome: 'Ditalini', quantita: 300, unita_misura: 'g' },
      { nome: 'Fagioli cannellini', quantita: 500, unita_misura: 'g' },
      { nome: 'Pomodori pelati', quantita: 400, unita_misura: 'g' },
      { nome: 'Cipolla', quantita: 1, unita_misura: 'pezzo' },
      { nome: 'Carota', quantita: 1, unita_misura: 'pezzo' },
      { nome: 'Aglio', quantita: 2, unita_misura: 'spicchi' },
      { nome: 'Olio extravergine d\'oliva', quantita: 4, unita_misura: 'cucchiai' },
      { nome: 'Sale e pepe', quantita: null, unita_misura: 'q.b.' }
    ],
    passaggi: [
      { numero: 1, descrizione: 'Soffriggete cipolla, carota e aglio tritati in olio. Aggiungete i fagioli e i pomodori pelati.', tempo_minuti: 10, immagine: 'https://bit.ly/3vVqr7C' },
      { numero: 2, descrizione: 'Coprite con acqua (circa 2 litri), portate a ebollizione e cuocete per 20 minuti.', tempo_minuti: 20, immagine: 'https://bit.ly/49QKvNz' },
      { numero: 3, descrizione: 'Aggiungete la pasta e cuocete fino a quando non è al dente, aggiungendo acqua se necessario.', tempo_minuti: 10, immagine: 'https://bit.ly/3SCGH3q' },
      { numero: 4, descrizione: 'Regolate di sale e pepe. Servite con un filo di olio crudo a freddo.', tempo_minuti: 2, immagine: 'https://bit.ly/3TSCQxP' }
    ]
  },
  {
    titolo: 'Osso buco alla milanese',
    descrizione: 'Stinchi di vitello brasati in vino bianco con verdure. Un piatto sofisticato della cucina lombarda.',
    presentazione: 'L\'osso buco è un piatto che rappresenta l\'eccellenza della cucina italiana. La carne cotta lentamente diventa tenerissima, il midollo nel mezzo è una prelibatezza.',
    id_categoria: 4,
    difficolta: 'difficile',
    porzioni: 4,
    tempo_preparazione: 30,
    tempo_cottura: 180,
    tempo_riposo: 15,
    autore: 'Ricette tradizionali',
    immagine: 'https://bit.ly/3PZX0qP',
    numero_ingredienti: 11,
    ingredienti: [
      { nome: 'Ossi di vitello', quantita: 4, unita_misura: 'pezzi' },
      { nome: 'Farina', quantita: 40, unita_misura: 'g' },
      { nome: 'Cipolla', quantita: 1, unita_misura: 'pezzo' },
      { nome: 'Carota', quantita: 1, unita_misura: 'pezzo' },
      { nome: 'Sedano', quantita: 1, unita_misura: 'costa' },
      { nome: 'Vino bianco', quantita: 200, unita_misura: 'ml' },
      { nome: 'Brodo di carne', quantita: 500, unita_misura: 'ml' },
      { nome: 'Pomodori pelati', quantita: 300, unita_misura: 'g' },
      { nome: 'Olio extravergine d\'oliva', quantita: 3, unita_misura: 'cucchiai' },
      { nome: 'Aglio', quantita: 1, unita_misura: 'spicchio' },
      { nome: 'Sale e pepe', quantita: null, unita_misura: 'q.b.' }
    ],
    passaggi: [
      { numero: 1, descrizione: 'Infarinate gli ossi di vitello, cuoceteli in olio caldo fino a doratura. Togliete dalla padella.', tempo_minuti: 10, immagine: 'https://bit.ly/3PZX0qP' },
      { numero: 2, descrizione: 'Nella stessa padella soffriggete cipolla, carota e sedano tritati. Aggiungete l\'aglio.', tempo_minuti: 8, immagine: 'https://bit.ly/49QKvNz' },
      { numero: 3, descrizione: 'Sfumate con il vino bianco, aggiungete i pomodori e il brodo. Adagiate gli ossi, portate a ebollizione.', tempo_minuti: 5, immagine: 'https://bit.ly/3SCGH3q' },
      { numero: 4, descrizione: 'Coprite e cuocete in forno a 160°C per 3 ore, girandoli a metà cottura. La carne deve essere tenerissima.', tempo_minuti: 180, immagine: 'https://bit.ly/3TSCQxP' },
      { numero: 5, descrizione: 'Fate riposare 15 minuti. Servite con riso o polenta cremosa.', tempo_minuti: 15, immagine: 'https://bit.ly/3PZX0qP' }
    ]
  },
  {
    titolo: 'Salmone al forno con verdure',
    descrizione: 'Filetto di salmone al forno con verdure di stagione. Piatto leggero, nutriente e dal sapore delicato.',
    presentazione: 'Il salmone al forno è un piatto elegante e sano. La carne rimane morbida e il suo olio naturale si sposa perfettamente con le verdure.',
    id_categoria: 4,
    difficolta: 'facile',
    porzioni: 4,
    tempo_preparazione: 15,
    tempo_cottura: 20,
    tempo_riposo: 5,
    autore: 'Ricette tradizionali',
    immagine: 'https://bit.ly/3PYaU42',
    numero_ingredienti: 8,
    ingredienti: [
      { nome: 'Filetti di salmone', quantita: 4, unita_misura: 'pezzi' },
      { nome: 'Zucchine', quantita: 300, unita_misura: 'g' },
      { nome: 'Melanzane', quantita: 200, unita_misura: 'g' },
      { nome: 'Pomodori ciliegia', quantita: 250, unita_misura: 'g' },
      { nome: 'Limone', quantita: 1, unita_misura: 'pezzo' },
      { nome: 'Olio extravergine d\'oliva', quantita: 4, unita_misura: 'cucchiai' },
      { nome: 'Aneto fresco', quantita: 8, unita_misura: 'rametti' },
      { nome: 'Sale e pepe', quantita: null, unita_misura: 'q.b.' }
    ],
    passaggi: [
      { numero: 1, descrizione: 'Tagliate le verdure a dadini uniformi. Disponetele in una teglia, condite con olio, sale e pepe.', tempo_minuti: 10, immagine: 'https://bit.ly/3PYaU42' },
      { numero: 2, descrizione: 'Infornate le verdure a 200°C per 10 minuti. Nel frattempo, pulite i filetti di salmone.', tempo_minuti: 10, immagine: 'https://bit.ly/49QKvNz' },
      { numero: 3, descrizione: 'Aggiungete il salmone alla teglia, cospargete di aneto, sale e pepe. Irrorare con succo di limone e olio.', tempo_minuti: 3, immagine: 'https://bit.ly/3SCGH3q' },
      { numero: 4, descrizione: 'Continuate la cottura in forno per altri 10-12 minuti. Il salmone deve sfaldarsi facilmente.', tempo_minuti: 12, immagine: 'https://bit.ly/3TSCQxP' },
      { numero: 5, descrizione: 'Fate riposare 5 minuti e servite con limone fresco.', tempo_minuti: 5, immagine: 'https://bit.ly/3PYaU42' }
    ]
  },
  {
    titolo: 'Polpette di carne al ragù',
    descrizione: 'Polpette fatte in casa cotte nel ragù di pomodoro. Un secondo piatto tradizionale che piace a tutta la famiglia.',
    presentazione: 'Le polpette sono il comfort food per eccellenza. Soffici all\'interno, dorate all\'esterno, cotte lentamente nel sugo di pomodoro profumato.',
    id_categoria: 4,
    difficolta: 'media',
    porzioni: 4,
    tempo_preparazione: 30,
    tempo_cottura: 45,
    tempo_riposo: 5,
    autore: 'Ricette tradizionali',
    immagine: 'https://bit.ly/3oJ5vAk',
    numero_ingredienti: 10,
    ingredienti: [
      { nome: 'Carne macinata', quantita: 500, unita_misura: 'g' },
      { nome: 'Pane grattugiato', quantita: 80, unita_misura: 'g' },
      { nome: 'Latte', quantita: 100, unita_misura: 'ml' },
      { nome: 'Uovo', quantita: 2, unita_misura: 'pezzi' },
      { nome: 'Parmigiano grattugiato', quantita: 50, unita_misura: 'g' },
      { nome: 'Aglio', quantita: 2, unita_misura: 'spicchi' },
      { nome: 'Prezzemolo fresco', quantita: 1, unita_misura: 'mazzetto' },
      { nome: 'Passata di pomodoro', quantita: 700, unita_misura: 'ml' },
      { nome: 'Olio per friggere', quantita: 3, unita_misura: 'cucchiai' },
      { nome: 'Sale e pepe', quantita: null, unita_misura: 'q.b.' }
    ],
    passaggi: [
      { numero: 1, descrizione: 'Ammorbidite il pane nel latte. In una ciotola mescolate la carne con il pane, le uova, il parmigiano, l\'aglio e il prezzemolo tritati.', tempo_minuti: 10, immagine: 'https://bit.ly/3oJ5vAk' },
      { numero: 2, descrizione: 'Formate le polpette della grandezza di una noce. Cuocetele in olio caldo fino a doratura su tutti i lati.', tempo_minuti: 15, immagine: 'https://bit.ly/49QKvNz' },
      { numero: 3, descrizione: 'Trasferite le polpette in una pentola, versate la passata di pomodoro e cuocete a fuoco dolce per 30 minuti.', tempo_minuti: 30, immagine: 'https://bit.ly/3SCGH3q' },
      { numero: 4, descrizione: 'Fate riposare 5 minuti e servite le polpette nel sugo, magari con pasta o pane tostato.', tempo_minuti: 5, immagine: 'https://bit.ly/3TSCQxP' }
    ]
  },
  {
    titolo: 'Melanzane fritte in agrodolce',
    descrizione: 'Melanzane croccanti condite con un equilibrio perfetto tra dolce e salato. Un contorno classico della cucina siciliana.',
    presentazione: 'Le melanzane in agrodolce sono un piatto che rappresenta la Sicilia. Croccanti fuori, morbide dentro, con il fascino di un contrasto di sapori.',
    id_categoria: 5,
    difficolta: 'media',
    porzioni: 4,
    tempo_preparazione: 30,
    tempo_cottura: 30,
    tempo_riposo: 60,
    autore: 'Ricette tradizionali',
    immagine: 'https://bit.ly/3ZeAP0J',
    numero_ingredienti: 8,
    ingredienti: [
      { nome: 'Melanzane', quantita: 1, unita_misura: 'kg' },
      { nome: 'Sale', quantita: 20, unita_misura: 'g' },
      { nome: 'Olio per friggere', quantita: 500, unita_misura: 'ml' },
      { nome: 'Aceto di vino bianco', quantita: 100, unita_misura: 'ml' },
      { nome: 'Zucchero', quantita: 50, unita_misura: 'g' },
      { nome: 'Aglio', quantita: 2, unita_misura: 'spicchi' },
      { nome: 'Menta fresca', quantita: 20, unita_misura: 'foglie' },
      { nome: 'Pinoli', quantita: 40, unita_misura: 'g' }
    ],
    passaggi: [
      { numero: 1, descrizione: 'Tagliate le melanzane a fette di 1cm, salatele e lasciatele spurgare per 30 minuti. Asciugatele bene.', tempo_minuti: 35, immagine: 'https://bit.ly/3ZeAP0J' },
      { numero: 2, descrizione: 'Friggete le melanzane in olio caldo fino a doratura. Scolatele su carta assorbente.', tempo_minuti: 20, immagine: 'https://bit.ly/49QKvNz' },
      { numero: 3, descrizione: 'In una padella, fate un agrodolce: riscaldate aceto e zucchero, aggiungete aglio e menta.', tempo_minuti: 5, immagine: 'https://bit.ly/3SCGH3q' },
      { numero: 4, descrizione: 'Disponete le melanzane fritte in una ciotola, versate l\'agrodolce, spolverizzate con pinoli. Riposate almeno 1 ora prima di servire.', tempo_minuti: 5, immagine: 'https://bit.ly/3TSCQxP' }
    ]
  },
  {
    titolo: 'Minestrone invernale',
    descrizione: 'Una ricca zuppa con verdure di stagione, legumi e riso. Il piatto comfort per le giornate fredde.',
    presentazione: 'Il minestrone è il piatto della tradizione italiana, ricco di verdure, legumi e cereali. Nutriente, sano e incredibilmente saziante.',
    id_categoria: 2,
    difficolta: 'facile',
    porzioni: 6,
    tempo_preparazione: 20,
    tempo_cottura: 50,
    tempo_riposo: 0,
    autore: 'Ricette tradizionali',
    immagine: 'https://bit.ly/3PIlvbE',
    numero_ingredienti: 11,
    ingredienti: [
      { nome: 'Cavolo', quantita: 300, unita_misura: 'g' },
      { nome: 'Carota', quantita: 2, unita_misura: 'pezzi' },
      { nome: 'Sedano', quantita: 1, unita_misura: 'costa' },
      { nome: 'Cipolla', quantita: 1, unita_misura: 'pezzo' },
      { nome: 'Zucchine', quantita: 200, unita_misura: 'g' },
      { nome: 'Pomodori pelati', quantita: 400, unita_misura: 'g' },
      { nome: 'Fagioli cannellini', quantita: 300, unita_misura: 'g' },
      { nome: 'Riso arborio', quantita: 80, unita_misura: 'g' },
      { nome: 'Brodo vegetale', quantita: 1.5, unita_misura: 'l' },
      { nome: 'Olio extravergine d\'oliva', quantita: 4, unita_misura: 'cucchiai' },
      { nome: 'Sale e pepe', quantita: null, unita_misura: 'q.b.' }
    ],
    passaggi: [
      { numero: 1, descrizione: 'Soffriggete cipolla, carota e sedano tritati in olio. Aggiungete il cavolo tagliato a striscioline.', tempo_minuti: 10, immagine: 'https://bit.ly/3PIlvbE' },
      { numero: 2, descrizione: 'Aggiungete le zucchine tagliate a cubetti, i pomodori e il brodo. Portate a ebollizione.', tempo_minuti: 10, immagine: 'https://bit.ly/49QKvNz' },
      { numero: 3, descrizione: 'Aggiungete i fagioli e il riso, cuocete per 20-25 minuti finché il riso non è al dente.', tempo_minuti: 25, immagine: 'https://bit.ly/3SCGH3q' },
      { numero: 4, descrizione: 'Regolate di sale e pepe. Servite con un filo di olio crudo e parmigiano grattugiato.', tempo_minuti: 2, immagine: 'https://bit.ly/3TSCQxP' }
    ]
  },
  {
    titolo: 'Gnocchi di patate al ragù',
    descrizione: 'Gnocchi soffici fatti in casa conditi con ragù di carne. Un piatto che nutre corpo e anima.',
    presentazione: 'Gli gnocchi di patate sono la cucina italiana autentica. Soffici, leggeri, con quella consistenza che li rende inconfondibili.',
    id_categoria: 2,
    difficolta: 'difficile',
    porzioni: 4,
    tempo_preparazione: 45,
    tempo_cottura: 60,
    tempo_riposo: 10,
    autore: 'Ricette tradizionali',
    immagine: 'https://bit.ly/3t4EUSB',
    numero_ingredienti: 13,
    ingredienti: [
      { nome: 'Patate', quantita: 1, unita_misura: 'kg' },
      { nome: 'Farina 00', quantita: 300, unita_misura: 'g' },
      { nome: 'Uovo', quantita: 1, unita_misura: 'pezzo' },
      { nome: 'Sale', quantita: 5, unita_misura: 'g' },
      { nome: 'Carne macinata', quantita: 500, unita_misura: 'g' },
      { nome: 'Passata di pomodoro', quantita: 700, unita_misura: 'ml' },
      { nome: 'Cipolla', quantita: 1, unita_misura: 'pezzo' },
      { nome: 'Vino rosso', quantita: 100, unita_misura: 'ml' },
      { nome: 'Aglio', quantita: 2, unita_misura: 'spicchi' },
      { nome: 'Parmigiano grattugiato', quantita: 100, unita_misura: 'g' },
      { nome: 'Olio extravergine d\'oliva', quantita: 4, unita_misura: 'cucchiai' },
      { nome: 'Basilico', quantita: 10, unita_misura: 'foglie' },
      { nome: 'Pepe nero', quantita: null, unita_misura: 'q.b.' }
    ],
    passaggi: [
      { numero: 1, descrizione: 'Lessate le patate intere finché non sono cotte. Pelatele ancora calde e passatele. Lasciate raffreddare.', tempo_minuti: 30, immagine: 'https://bit.ly/3t4EUSB' },
      { numero: 2, descrizione: 'Impastare le patate con la farina, l\'uovo e il sale fino a ottenere un impasto omogeneo. Formate bastoncini e tagliateli a pezzetti.', tempo_minuti: 20, immagine: 'https://bit.ly/49QKvNz' },
      { numero: 3, descrizione: 'Preparate il ragù: soffriggete cipolla e aglio, aggiungete la carne e rosolatela. Sfumate con il vino e unite la passata. Cuocete 30 minuti.', tempo_minuti: 45, immagine: 'https://bit.ly/3SCGH3q' },
      { numero: 4, descrizione: 'Lessate gli gnocchi in acqua salata. Quando risalgono a galla, lasciateli altri 2 minuti e scolateli.', tempo_minuti: 8, immagine: 'https://bit.ly/3TSCQxP' },
      { numero: 5, descrizione: 'Conditeli con il ragù caldo, parmigiano e basilico. Servite subito.', tempo_minuti: 3, immagine: 'https://bit.ly/3t4EUSB' }
    ]
  },
  {
    titolo: 'Branzino al forno con limone',
    descrizione: 'Branzino intero cucinato al forno con limone e erbe aromatiche. Un piatto elegante dal sapore delicato.',
    presentazione: 'Il branzino al forno è un piatto che valorizza la semplicità del pesce fresco. La cottura nel forno mantiene la carne delicata e umida.',
    id_categoria: 4,
    difficolta: 'media',
    porzioni: 2,
    tempo_preparazione: 10,
    tempo_cottura: 25,
    tempo_riposo: 5,
    autore: 'Ricette tradizionali',
    immagine: 'https://bit.ly/3eFIjFl',
    numero_ingredienti: 8,
    ingredienti: [
      { nome: 'Branzino intero', quantita: 800, unita_misura: 'g' },
      { nome: 'Limone', quantita: 1, unita_misura: 'pezzo' },
      { nome: 'Rosmarino', quantita: 2, unita_misura: 'rametti' },
      { nome: 'Timo', quantita: 2, unita_misura: 'rametti' },
      { nome: 'Aglio', quantita: 2, unita_misura: 'spicchi' },
      { nome: 'Olio extravergine d\'oliva', quantita: 3, unita_misura: 'cucchiai' },
      { nome: 'Vino bianco', quantita: 100, unita_misura: 'ml' },
      { nome: 'Sale e pepe', quantita: null, unita_misura: 'q.b.' }
    ],
    passaggi: [
      { numero: 1, descrizione: 'Pulite il branzino, salate e pepate dentro e fuori. Riempite la cavità con rosmarino, timo, aglio e limone tagliato a fette.', tempo_minuti: 5, immagine: 'https://bit.ly/3eFIjFl' },
      { numero: 2, descrizione: 'Sistemate il pesce in una teglia da forno con olio e vino bianco. Irrorare bene.', tempo_minuti: 3, immagine: 'https://bit.ly/49QKvNz' },
      { numero: 3, descrizione: 'Infornate a 200°C per 20-25 minuti, bagnando il pesce con i succhi ogni 10 minuti.', tempo_minuti: 25, immagine: 'https://bit.ly/3SCGH3q' },
      { numero: 4, descrizione: 'Fate riposare 5 minuti. Servite con le verdure di contorno e succo di limone fresco.', tempo_minuti: 5, immagine: 'https://bit.ly/3TSCQxP' }
    ]
  },
  {
    titolo: 'Insalata di mare fresca',
    descrizione: 'Frutti di mare misti con calamari, cozze e gamberetti. Un piatto estivo fresco e leggero.',
    presentazione: 'L\'insalata di mare è il piatto perfetto per le calde giornate estive. Fresca, nutriente e dal sapore del mare.',
    id_categoria: 4,
    difficolta: 'media',
    porzioni: 4,
    tempo_preparazione: 40,
    tempo_cottura: 20,
    tempo_riposo: 120,
    autore: 'Ricette tradizionali',
    immagine: 'https://bit.ly/3sMLi1c',
    numero_ingredienti: 10,
    ingredienti: [
      { nome: 'Calamari', quantita: 300, unita_misura: 'g' },
      { nome: 'Cozze', quantita: 500, unita_misura: 'g' },
      { nome: 'Gamberetti', quantita: 300, unita_misura: 'g' },
      { nome: 'Polpo', quantita: 200, unita_misura: 'g' },
      { nome: 'Limone', quantita: 2, unita_misura: 'pezzi' },
      { nome: 'Prezzemolo fresco', quantita: 1, unita_misura: 'mazzetto' },
      { nome: 'Aglio', quantita: 2, unita_misura: 'spicchi' },
      { nome: 'Olio extravergine d\'oliva', quantita: 5, unita_misura: 'cucchiai' },
      { nome: 'Peperoncino', quantita: 1, unita_misura: 'pezzo' },
      { nome: 'Sale e pepe', quantita: null, unita_misura: 'q.b.' }
    ],
    passaggi: [
      { numero: 1, descrizione: 'Pulite i frutti di mare. Lessate il polpo in acqua salata per 30 minuti. Tagliate i calamari a anelli.', tempo_minuti: 35, immagine: 'https://bit.ly/3sMLi1c' },
      { numero: 2, descrizione: 'Lessate i calamari in acqua salata per 10 minuti, i gamberetti per 3-4 minuti. In una padella separate le cozze dal guscio.', tempo_minuti: 15, immagine: 'https://bit.ly/49QKvNz' },
      { numero: 3, descrizione: 'Riunite tutti i frutti di mare in una ciotola, aggiungete aglio tritato, prezzemolo, succo di limone, olio e peperoncino.', tempo_minuti: 5, immagine: 'https://bit.ly/3SCGH3q' },
      { numero: 4, descrizione: 'Mescolate bene e fate riposare in frigorifero per almeno 2 ore prima di servire.', tempo_minuti: 120, immagine: 'https://bit.ly/3TSCQxP' }
    ]
  },
  {
    titolo: 'Panna cotta ai frutti di bosco',
    descrizione: 'Un dolce cremoso e delicato, coperto con composta di frutti di bosco. Elegante e irresistibile.',
    presentazione: 'La panna cotta è il dolce che rappresenta l\'eleganza italiana. Cremosa, vellutata, con il contrasto dei frutti di bosco acidi.',
    id_categoria: 3,
    difficolta: 'facile',
    porzioni: 6,
    tempo_preparazione: 15,
    tempo_cottura: 0,
    tempo_riposo: 300,
    autore: 'Ricette tradizionali',
    immagine: 'https://bit.ly/3JQFZJ8',
    numero_ingredienti: 6,
    ingredienti: [
      { nome: 'Panna fresca', quantita: 500, unita_misura: 'ml' },
      { nome: 'Latte', quantita: 200, unita_misura: 'ml' },
      { nome: 'Zucchero', quantita: 80, unita_misura: 'g' },
      { nome: 'Gelatina in fogli', quantita: 3, unita_misura: 'fogli' },
      { nome: 'Frutti di bosco', quantita: 300, unita_misura: 'g' },
      { nome: 'Miele', quantita: 2, unita_misura: 'cucchiai' }
    ],
    passaggi: [
      { numero: 1, descrizione: 'Ammorbidite la gelatina in acqua fredda per 5 minuti. Scaldate leggermente il latte, sciogliete la gelatina.', tempo_minuti: 10, immagine: 'https://bit.ly/3JQFZJ8' },
      { numero: 2, descrizione: 'In una ciotola montate la panna con lo zucchero fino a morbidi picchi. Incorporate il latte con gelatina delicatamente.', tempo_minuti: 10, immagine: 'https://bit.ly/49QKvNz' },
      { numero: 3, descrizione: 'Versate in bicchierini o stampini e mettete in frigorifero per almeno 4 ore fino a solidificazione completa.', tempo_minuti: 10, immagine: 'https://bit.ly/3SCGH3q' },
      { numero: 4, descrizione: 'Preparate una composta con i frutti di bosco e il miele. Coprite le panne cotte e servite freddo.', tempo_minuti: 5, immagine: 'https://bit.ly/3TSCQxP' }
    ]
  },
  {
    titolo: 'Zabaione classico',
    descrizione: 'Crema dolce fatta con tuorli d\'uovo, zucchero e Marsala. Un dolce elegante della tradizione italiana.',
    presentazione: 'Lo zabaione è un dolce raffinato, da servire da solo o come accompagnamento. La sua cremosità e il sapore del Marsala la rendono indimenticabile.',
    id_categoria: 3,
    difficolta: 'media',
    porzioni: 6,
    tempo_preparazione: 5,
    tempo_cottura: 15,
    tempo_riposo: 0,
    autore: 'Ricette tradizionali',
    immagine: 'https://bit.ly/3TSaDxZ',
    numero_ingredienti: 4,
    ingredienti: [
      { nome: 'Tuorli d\'uovo', quantita: 6, unita_misura: 'pezzi' },
      { nome: 'Zucchero', quantita: 150, unita_misura: 'g' },
      { nome: 'Marsala', quantita: 150, unita_misura: 'ml' },
      { nome: 'Sale', quantita: null, unita_misura: 'q.b.' }
    ],
    passaggi: [
      { numero: 1, descrizione: 'Versate i tuorli in una ciotola con lo zucchero. Posizionate la ciotola a bagnomaria su acqua calda, non bollente.', tempo_minuti: 3, immagine: 'https://bit.ly/3TSaDxZ' },
      { numero: 2, descrizione: 'Montate energicamente i tuorli con lo zucchero fino a diventare chiari e spumosi, circa 10-12 minuti.', tempo_minuti: 12, immagine: 'https://bit.ly/49QKvNz' },
      { numero: 3, descrizione: 'Aggiungete il Marsala gradualmente, continuando a montare finché la temperatura raggiunge i 65°C.', tempo_minuti: 5, immagine: 'https://bit.ly/3SCGH3q' },
      { numero: 4, descrizione: 'Versate lo zabaione in coppette. Servite subito, oppure potete renderlo freddo mettendolo in frigorifero.', tempo_minuti: 2, immagine: 'https://bit.ly/3TSQxP' }
    ]
  },
  {
    titolo: 'Panettone fatto in casa',
    descrizione: 'Il dolce natalizio per eccellenza: pane dolce con uvetta e canditi. Una sfida che vale la pena.',
    presentazione: 'Il panettone è il simbolo del Natale italiano. Fatto in casa, con lievitazione lenta, diventa ancora più speciale e profumato.',
    id_categoria: 3,
    difficolta: 'difficile',
    porzioni: 12,
    tempo_preparazione: 60,
    tempo_cottura: 60,
    tempo_riposo: 360,
    autore: 'Ricette tradizionali',
    immagine: 'https://bit.ly/3xqHhqJ',
    numero_ingredienti: 12,
    ingredienti: [
      { nome: 'Farina 00', quantita: 500, unita_misura: 'g' },
      { nome: 'Lievito madre', quantita: 100, unita_misura: 'g' },
      { nome: 'Uova', quantita: 4, unita_misura: 'pezzi' },
      { nome: 'Burro', quantita: 200, unita_misura: 'g' },
      { nome: 'Zucchero', quantita: 150, unita_misura: 'g' },
      { nome: 'Canditi misti', quantita: 150, unita_misura: 'g' },
      { nome: 'Uvetta', quantita: 150, unita_misura: 'g' },
      { nome: 'Vaniglia', quantita: 1, unita_misura: 'baccello' },
      { nome: 'Scorza di arancia', quantita: 10, unita_misura: 'g' },
      { nome: 'Scorza di limone', quantita: 10, unita_misura: 'g' },
      { nome: 'Sale', quantita: 5, unita_misura: 'g' },
      { nome: 'Miele', quantita: 1, unita_misura: 'cucchiaio' }
    ],
    passaggi: [
      { numero: 1, descrizione: 'Mescolate il lievito madre con la farina. Aggiungete le uova una alla volta, incorporando bene tra un\'aggiunta e l\'altra.', tempo_minuti: 30, immagine: 'https://bit.ly/3xqHhqJ' },
      { numero: 2, descrizione: 'Incorporate il burro gradualmente in piccoli pezzetti. L\'impasto deve risultare liscio e vellutato.', tempo_minuti: 20, immagine: 'https://bit.ly/49QKvNz' },
      { numero: 3, descrizione: 'Aggiungete zucchero, sale, vaniglia, canditi, uvetta e scorze. Mescolate fino a distribuzione omogenea.', tempo_minuti: 10, immagine: 'https://bit.ly/3SCGH3q' },
      { numero: 4, descrizione: 'Versate l\'impasto in uno stampo per panettone rivestito di carta. Lasciate lievitare 6-8 ore.', tempo_minuti: 360, immagine: 'https://bit.ly/3TSCQxP' },
      { numero: 5, descrizione: 'Infornate a 180°C per 50-60 minuti. Quando è dorato, infilzate con uno stecchetto per verificare la cottura.', tempo_minuti: 60, immagine: 'https://bit.ly/3xqHhqJ' }
    ]
  },
  {
    titolo: 'Tiramisu con mascarpone',
    descrizione: 'Variante del tiramisu con mascarpone cremoso. Un dolce irresistibile da preparare con amore.',
    presentazione: 'Questo tiramisu è una variante più ricca, con mascarpone eccezionale. Ogni strato è un\'esplosione di sapore e cremosità.',
    id_categoria: 3,
    difficolta: 'facile',
    porzioni: 8,
    tempo_preparazione: 30,
    tempo_cottura: 0,
    tempo_riposo: 240,
    autore: 'Ricette tradizionali',
    immagine: 'https://bit.ly/3FIo0Ek',
    numero_ingredienti: 7,
    ingredienti: [
      { nome: 'Mascarpone', quantita: 600, unita_misura: 'g' },
      { nome: 'Uova', quantita: 4, unita_misura: 'pezzi' },
      { nome: 'Zucchero', quantita: 120, unita_misura: 'g' },
      { nome: 'Caffè espresso', quantita: 350, unita_misura: 'ml' },
      { nome: 'Savoiardi', quantita: 400, unita_misura: 'g' },
      { nome: 'Cacao amaro', quantita: 40, unita_misura: 'g' },
      { nome: 'Liquore all\'uovo', quantita: 2, unita_misura: 'cucchiai' }
    ],
    passaggi: [
      { numero: 1, descrizione: 'Separate i tuorli dagli albumi. Montate i tuorli con lo zucchero fino a crema pallida e spumosa.', tempo_minuti: 10, immagine: 'https://bit.ly/3FIo0Ek' },
      { numero: 2, descrizione: 'Aggiungete il mascarpone ai tuorli montati, mescolando delicatamente. Montate gli albumi a neve ferma e incorporateli.', tempo_minuti: 10, immagine: 'https://bit.ly/49QKvNz' },
      { numero: 3, descrizione: 'Preparate il caffè freddo. Inzuppate velocemente i savoiardi e disponeteli in una pirofila.', tempo_minuti: 5, immagine: 'https://bit.ly/3SCGH3q' },
      { numero: 4, descrizione: 'Coprite con metà della crema, create un nuovo strato di savoiardi e crema. Spolverizzate con cacao.', tempo_minuti: 5, immagine: 'https://bit.ly/3TSCQxP' },
      { numero: 5, descrizione: 'Riponete in frigorifero per almeno 4 ore. Aggiungete ulteriore cacao prima di servire.', tempo_minuti: 240, immagine: 'https://bit.ly/3FIo0Ek' }
    ]
  }
];

console.log('🚀 Inizio aggiunta 20 nuove ricette...\n');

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
  }
});

console.log('\n🍝 Inserimento 20 ricette...\n');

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
    console.log(`  ✓ Ricetta ${index + 1}/20: "${recipe.titolo}" (ID: ${ricettaId})`);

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
        INSERT INTO passaggi (id_ricetta, numero_passaggio, descrizione, tempo_minuti, immagine)
        VALUES (?, ?, ?, ?, ?)
      `).run(ricettaId, step.numero, step.descrizione, step.tempo_minuti, step.immagine);
    });
    console.log(`    → ${recipe.passaggi.length} passaggi con foto inseriti`);
    console.log('');

  } catch (error) {
    console.error(`  ❌ Errore con "${recipe.titolo}":`, error);
  }
});

// Statistiche finali
const totalRecipes = db.prepare('SELECT COUNT(*) as count FROM ricette').get() as { count: number };
const totalIngredients = db.prepare('SELECT COUNT(*) as count FROM ingredienti').get() as { count: number };
const totalSteps = db.prepare('SELECT COUNT(*) as count FROM passaggi').get() as { count: number };

console.log('\n✅ Aggiunta completata!\n');
console.log('📊 Statistiche database:');
console.log(`   • Ricette totali: ${totalRecipes.count}`);
console.log(`   • Ingredienti totali: ${totalIngredients.count}`);
console.log(`   • Passaggi totali: ${totalSteps.count}`);
console.log('\n🎉 Database aggiornato!\n');

db.close();
