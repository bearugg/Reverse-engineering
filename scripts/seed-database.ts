/**
 * Script di Seed del Database
 * 
 * Popola il database con:
 * - 50 utenti registrati con dati realistici
 * - Valutazioni alle ricette
 * - Commenti inerenti alle ricette
 * - Visualizzazioni (ricette, categorie, occasioni speciali)
 * - Ricette salvate
 * - Dati hardcodati per utenti non registrati e acquisti strumenti
 * 
 * Data allineamento: 1 Febbraio 2026
 */

import Database from 'better-sqlite3';
import bcrypt from 'bcryptjs';
import path from 'path';

const dbPath = path.join(process.cwd(), 'database.sqlite');
const db = new Database(dbPath);

// ============================================
// DATI DI BASE
// ============================================

const nomiMaschili = [
  'Marco', 'Luca', 'Andrea', 'Francesco', 'Alessandro', 'Matteo', 'Lorenzo', 
  'Davide', 'Simone', 'Gabriele', 'Riccardo', 'Stefano', 'Giuseppe', 'Antonio',
  'Giovanni', 'Nicola', 'Tommaso', 'Federico', 'Michele', 'Roberto', 'Paolo',
  'Vincenzo', 'Fabio', 'Diego', 'Daniele', 'Emanuele', 'Alberto', 'Cristian'
];

const nomiFemminili = [
  'Giulia', 'Chiara', 'Francesca', 'Sara', 'Martina', 'Elena', 'Valentina',
  'Alessia', 'Silvia', 'Laura', 'Anna', 'Maria', 'Sofia', 'Giorgia', 'Elisa',
  'Federica', 'Roberta', 'Cristina', 'Alessandra', 'Serena', 'Monica', 'Claudia'
];

const cognomi = [
  'Rossi', 'Russo', 'Ferrari', 'Esposito', 'Bianchi', 'Romano', 'Colombo',
  'Ricci', 'Marino', 'Greco', 'Bruno', 'Gallo', 'Conti', 'De Luca', 'Mancini',
  'Costa', 'Giordano', 'Rizzo', 'Lombardi', 'Moretti', 'Barbieri', 'Fontana',
  'Santoro', 'Mariani', 'Rinaldi', 'Caruso', 'Ferrara', 'Galli', 'Martini',
  'Leone', 'Longo', 'Gentile', 'Martinelli', 'Vitale', 'Lombardo', 'Serra',
  'Coppola', 'De Santis', 'D\'Angelo', 'Marchetti', 'Parisi', 'Villa', 'Conte',
  'Ferraro', 'Ferri', 'Fabbri', 'Bianco', 'Marini', 'Grasso', 'Valentini'
];

const domini = ['gmail.com', 'hotmail.it', 'yahoo.it', 'libero.it', 'outlook.it', 'email.it'];

// Commenti realistici per le ricette (suddivisi per tipo)
const commentiPositivi = [
  'Ricetta fantastica! L\'ho preparata per la mia famiglia e tutti hanno fatto i complimenti.',
  'Facilissima da seguire e il risultato è strepitoso. La rifarò sicuramente!',
  'Ho provato questa ricetta e devo dire che è venuta davvero bene. Consigliatissima!',
  'Ottima ricetta, ingredienti semplici e risultato eccellente. Grazie per la condivisione!',
  'Preparata ieri sera, una vera delizia! I miei ospiti ne hanno parlato per tutta la sera.',
  'Ricetta perfetta, seguita alla lettera e il risultato è stato sorprendente!',
  'Mai mangiato niente di così buono! Grazie per questa meravigliosa ricetta.',
  'Semplicemente perfetta. Morbida, saporita e davvero facile da preparare.',
  'Ho seguito la ricetta passo passo ed è venuta benissimo. Davvero complimenti!',
  'Una delle migliori ricette che abbia mai provato. Da rifare assolutamente!'
];

const commentiCostruttivi = [
  'Buona ricetta, ho aggiunto un pizzico di cannella in più e il sapore è migliorato.',
  'Ottima base, io ho usato il miele al posto dello zucchero e funziona benissimo.',
  'Ricetta valida, forse un po\' troppo dolce per i miei gusti ma nel complesso buona.',
  'Buon risultato, ho ridotto leggermente i tempi di cottura perché tendeva a seccarsi.',
  'Interessante, la prossima volta proverò ad aggiungere un po\' di limone grattugiato.',
  'Ricetta ben spiegata, io consiglierei di aumentare leggermente le dosi per 4 persone.',
  'Buona ma secondo me manca un po\' di sapidità, ho aggiunto un pizzico di sale.',
  'Ottima idea, io ho sostituito il burro con l\'olio ed è venuta più leggera.'
];

const commentiDomande = [
  'Ciao, posso sostituire il latte intero con quello di mandorla?',
  'Quanto tempo può essere conservata in frigo?',
  'È possibile preparare l\'impasto il giorno prima?',
  'Si può congelare? Se sì, come consigli di farlo?',
  'Posso usare la farina integrale al posto di quella bianca?',
  'Qual è il momento migliore per servire questo piatto?',
  'Esiste una variante senza glutine di questa ricetta?',
  'Posso dimezzare le dosi per 2 persone mantenendo le proporzioni?'
];

// ============================================
// FUNZIONI UTILITY
// ============================================

/**
 * Genera una data casuale tra due date
 */
function randomDate(start: Date, end: Date): string {
  const date = new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
  return date.toISOString().replace('T', ' ').substring(0, 19);
}

/**
 * Genera una data casuale nel passato (ultimi 6 mesi fino al 1 feb 2026)
 */
function randomPastDate(): string {
  const end = new Date('2026-02-01T23:59:59');
  const start = new Date('2025-08-01T00:00:00'); // 6 mesi fa
  return randomDate(start, end);
}

/**
 * Sceglie un elemento casuale da un array
 */
function randomChoice<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

/**
 * Genera un numero casuale tra min e max (inclusi)
 */
function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * Genera username dal nome e cognome
 */
function generateUsername(nome: string, cognome: string, index: number): string {
  const variants = [
    `${nome.toLowerCase()}.${cognome.toLowerCase()}`,
    `${nome.toLowerCase()}${cognome.toLowerCase()}`,
    `${nome.toLowerCase()}_${cognome.toLowerCase()}`,
    `${nome.charAt(0).toLowerCase()}${cognome.toLowerCase()}`,
    `${nome.toLowerCase()}${randomInt(10, 99)}`,
    `${cognome.toLowerCase()}_${nome.charAt(0).toLowerCase()}`,
  ];
  
  return variants[index % variants.length];
}

/**
 * Genera email dall'username
 */
function generateEmail(username: string): string {
  const dominio = randomChoice(domini);
  return `${username}@${dominio}`;
}

// ============================================
// FUNZIONE PRINCIPALE
// ============================================

async function seedDatabase() {
  console.log('🌱 Inizio seed del database...\n');

  try {
    // ============================================
    // 1. CREAZIONE UTENTI (50 utenti)
    // ============================================
    console.log('👥 Creazione 50 utenti...');
    
    const utenti: number[] = [];
    const insertUser = db.prepare(`
      INSERT INTO users (username, nome, cognome, email, password, role, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    for (let i = 0; i < 50; i++) {
      const isFemminile = Math.random() > 0.5;
      const nome = isFemminile ? randomChoice(nomiFemminili) : randomChoice(nomiMaschili);
      const cognome = randomChoice(cognomi);
      const username = generateUsername(nome, cognome, i);
      const email = generateEmail(username);
      const password = 'password123'; // Password semplice per test
      const hashedPassword = await bcrypt.hash(password, 10);
      const role = 'user';
      const created_at = randomPastDate();

      try {
        const result = insertUser.run(username, nome, cognome, email, hashedPassword, role, created_at);
        utenti.push(result.lastInsertRowid as number);
      } catch (error: any) {
        // Skip duplicati
        if (error.message.includes('UNIQUE')) {
          console.log(`   ⚠ Username/email duplicato: ${username}, skip...`);
          i--; // Riprova
        } else {
          throw error;
        }
      }
    }
    console.log(`   ✓ ${utenti.length} utenti creati\n`);

    // ============================================
    // 2. OTTIENI RICETTE ESISTENTI
    // ============================================
    console.log('📖 Recupero ricette esistenti...');
    const ricette = db.prepare('SELECT id FROM ricette').all() as { id: number }[];
    console.log(`   ✓ ${ricette.length} ricette trovate\n`);

    if (ricette.length === 0) {
      console.log('⚠ Nessuna ricetta trovata nel database. Il seed continuerà con gli altri dati.\n');
    }

    // ============================================
    // 3. VALUTAZIONI ALLE RICETTE
    // ============================================
    if (ricette.length > 0) {
      console.log('⭐ Creazione valutazioni alle ricette...');
      const insertValutazione = db.prepare(`
        INSERT INTO valutazioni (id_ricetta, id_utente, voto, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?)
      `);

      let valutazioniCount = 0;
      
      // Ogni utente valuta casualmente tra 3 e 10 ricette
      for (const userId of utenti) {
        const numValutazioni = randomInt(3, 10);
        const ricetteScelte = new Set<number>();
        
        while (ricetteScelte.size < Math.min(numValutazioni, ricette.length)) {
          ricetteScelte.add(randomChoice(ricette).id);
        }

        for (const ricettaId of ricetteScelte) {
          const voto = randomInt(3, 5); // Prevalentemente voti alti (3-5 stelle)
          const dataValutazione = randomPastDate();
          
          try {
            insertValutazione.run(ricettaId, userId, voto, dataValutazione, dataValutazione);
            valutazioniCount++;
          } catch (error) {
            // Skip se già esiste valutazione
          }
        }
      }
      console.log(`   ✓ ${valutazioniCount} valutazioni create\n`);
    }

    // ============================================
    // 4. COMMENTI ALLE RICETTE
    // ============================================
    if (ricette.length > 0) {
      console.log('💬 Creazione commenti alle ricette...');
      const insertCommento = db.prepare(`
        INSERT INTO commenti (id_ricetta, id_utente, parent_id, nome_utente, testo, created_at)
        VALUES (?, ?, ?, ?, ?, ?)
      `);

      let commentiCount = 0;
      
      // Ogni utente commenta casualmente tra 2 e 8 ricette
      for (const userId of utenti) {
        const userData = db.prepare('SELECT nome, cognome FROM users WHERE id = ?').get(userId) as any;
        const nomeCompleto = `${userData.nome} ${userData.cognome}`;
        
        const numCommenti = randomInt(2, 8);
        const ricetteScelte = new Set<number>();
        
        while (ricetteScelte.size < Math.min(numCommenti, ricette.length)) {
          ricetteScelte.add(randomChoice(ricette).id);
        }

        for (const ricettaId of ricetteScelte) {
          // Scegli tipo di commento in base alla probabilità
          const tipoCommento = Math.random();
          let testo: string;
          
          if (tipoCommento < 0.7) { // 70% commenti positivi
            testo = randomChoice(commentiPositivi);
          } else if (tipoCommento < 0.9) { // 20% commenti costruttivi
            testo = randomChoice(commentiCostruttivi);
          } else { // 10% domande
            testo = randomChoice(commentiDomande);
          }
          
          const dataCommento = randomPastDate();
          
          insertCommento.run(ricettaId, userId, null, nomeCompleto, testo, dataCommento);
          commentiCount++;
        }
      }
      console.log(`   ✓ ${commentiCount} commenti creati\n`);
    }

    // ============================================
    // 5. VISUALIZZAZIONI RICETTE
    // ============================================
    if (ricette.length > 0) {
      console.log('👁 Creazione visualizzazioni ricette...');
      const insertVisualizzazione = db.prepare(`
        INSERT INTO ricette_visualizzazioni (id_ricetta, id_utente, created_at)
        VALUES (?, ?, ?)
      `);

      let visualizzazioniCount = 0;
      
      // Ogni utente visualizza casualmente tra 15 e 30 ricette
      for (const userId of utenti) {
        const numVisualizzazioni = randomInt(15, 30);
        
        for (let i = 0; i < numVisualizzazioni; i++) {
          const ricettaId = randomChoice(ricette).id;
          const dataVisualizzazione = randomPastDate();
          
          insertVisualizzazione.run(ricettaId, userId, dataVisualizzazione);
          visualizzazioniCount++;
        }
      }

      // Aggiungi visualizzazioni da utenti NON REGISTRATI (circa 30% del totale)
      const visualizzazioniNonRegistrati = Math.floor(visualizzazioniCount * 0.43); // 43% per avere più views da guest
      
      for (let i = 0; i < visualizzazioniNonRegistrati; i++) {
        const ricettaId = randomChoice(ricette).id;
        const dataVisualizzazione = randomPastDate();
        
        insertVisualizzazione.run(ricettaId, null, dataVisualizzazione);
      }
      
      visualizzazioniCount += visualizzazioniNonRegistrati;
      console.log(`   ✓ ${visualizzazioniCount} visualizzazioni ricette create (include utenti non registrati)\n`);
    }

    // ============================================
    // 6. VISUALIZZAZIONI CATEGORIE
    // ============================================
    console.log('📂 Creazione visualizzazioni categorie...');
    const categorie = db.prepare('SELECT id FROM categorie').all() as { id: number }[];
    
    if (categorie.length > 0) {
      const insertCategoriaView = db.prepare(`
        INSERT INTO categorie_visualizzazioni (id_categoria, id_utente, created_at)
        VALUES (?, ?, ?)
      `);

      let categorieViewsCount = 0;
      
      // Ogni utente visualizza casualmente tra 5 e 15 categorie
      for (const userId of utenti) {
        const numViews = randomInt(5, 15);
        
        for (let i = 0; i < numViews; i++) {
          const categoriaId = randomChoice(categorie).id;
          const dataView = randomPastDate();
          
          insertCategoriaView.run(categoriaId, userId, dataView);
          categorieViewsCount++;
        }
      }

      // Visualizzazioni da utenti non registrati (35% del totale)
      const viewsNonRegistrati = Math.floor(categorieViewsCount * 0.35);
      
      for (let i = 0; i < viewsNonRegistrati; i++) {
        const categoriaId = randomChoice(categorie).id;
        const dataView = randomPastDate();
        
        insertCategoriaView.run(categoriaId, null, dataView);
      }
      
      categorieViewsCount += viewsNonRegistrati;
      console.log(`   ✓ ${categorieViewsCount} visualizzazioni categorie create\n`);
    }

    // ============================================
    // 7. VISUALIZZAZIONI OCCASIONI SPECIALI (Raccolte)
    // ============================================
    console.log('🎉 Creazione visualizzazioni occasioni speciali...');
    const raccolte = db.prepare('SELECT id, nome FROM raccolte').all() as { id: number; nome: string }[];
    
    if (raccolte.length > 0) {
      const insertRaccoltaView = db.prepare(`
        INSERT INTO raccolte_visualizzazioni (id_raccolta, id_utente, created_at)
        VALUES (?, ?, ?)
      `);

      let raccolteViewsCount = 0;
      
      // Ogni utente visualizza casualmente tra 3 e 10 raccolte
      for (const userId of utenti) {
        const numViews = randomInt(3, 10);
        
        for (let i = 0; i < numViews; i++) {
          const raccoltaId = randomChoice(raccolte).id;
          const dataView = randomPastDate();
          
          insertRaccoltaView.run(raccoltaId, userId, dataView);
          raccolteViewsCount++;
        }
      }

      // Visualizzazioni da utenti non registrati (40% del totale)
      const viewsNonRegistrati = Math.floor(raccolteViewsCount * 0.4);
      
      for (let i = 0; i < viewsNonRegistrati; i++) {
        const raccoltaId = randomChoice(raccolte).id;
        const dataView = randomPastDate();
        
        insertRaccoltaView.run(raccoltaId, null, dataView);
      }
      
      raccolteViewsCount += viewsNonRegistrati;
      console.log(`   ✓ ${raccolteViewsCount} visualizzazioni occasioni speciali create\n`);
    }

    // ============================================
    // 8. RICETTE SALVATE
    // ============================================
    if (ricette.length > 0) {
      console.log('💾 Creazione ricette salvate...');
      const insertRicettaSalvata = db.prepare(`
        INSERT INTO ricette_salvate (id_utente, id_ricetta, data_salvataggio, note)
        VALUES (?, ?, ?, ?)
      `);

      let ricetteSalvateCount = 0;
      const noteEsempio = [
        'Da rifare assolutamente!',
        'Ottima per le feste',
        'Preferita della famiglia',
        'Da provare con variante al cioccolato',
        'Perfetta per ospiti',
        null, null, null // Molte senza note
      ];
      
      // Ogni utente salva casualmente tra 4 e 12 ricette
      for (const userId of utenti) {
        const numSalvate = randomInt(4, 12);
        const ricetteScelte = new Set<number>();
        
        while (ricetteScelte.size < Math.min(numSalvate, ricette.length)) {
          ricetteScelte.add(randomChoice(ricette).id);
        }

        for (const ricettaId of ricetteScelte) {
          const dataSalvataggio = randomPastDate();
          const nota = randomChoice(noteEsempio);
          
          try {
            insertRicettaSalvata.run(userId, ricettaId, dataSalvataggio, nota);
            ricetteSalvateCount++;
          } catch (error) {
            // Skip se già salvata
          }
        }
      }
      console.log(`   ✓ ${ricetteSalvateCount} ricette salvate create\n`);
    }

    // ============================================
    // 9. ACQUISTI STRUMENTI
    // ============================================
    console.log('🛒 Creazione acquisti strumenti...');
    const strumenti = db.prepare('SELECT id FROM strumenti').all() as { id: number }[];
    
    if (strumenti.length > 0) {
      const insertAcquisto = db.prepare(`
        INSERT INTO strumenti_acquisti (id_strumento, id_utente, created_at)
        VALUES (?, ?, ?)
      `);

      let acquistiCount = 0;
      
      // Circa 60% degli utenti acquista tra 1 e 3 strumenti
      const utentiAcquirenti = utenti.slice(0, Math.floor(utenti.length * 0.6));
      
      for (const userId of utentiAcquirenti) {
        const numAcquisti = randomInt(1, 3);
        
        for (let i = 0; i < numAcquisti; i++) {
          const strumentoId = randomChoice(strumenti).id;
          const dataAcquisto = randomPastDate();
          
          insertAcquisto.run(strumentoId, userId, dataAcquisto);
          acquistiCount++;
        }
      }

      // Acquisti da utenti NON REGISTRATI (hardcodati - 25% del totale)
      const acquistiNonRegistrati = Math.floor(acquistiCount * 0.33); // 33% per bilanciare
      
      for (let i = 0; i < acquistiNonRegistrati; i++) {
        const strumentoId = randomChoice(strumenti).id;
        const dataAcquisto = randomPastDate();
        
        insertAcquisto.run(strumentoId, null, dataAcquisto);
      }
      
      acquistiCount += acquistiNonRegistrati;
      console.log(`   ✓ ${acquistiCount} acquisti strumenti creati (include utenti non registrati)\n`);
    }

    // ============================================
    // 10. STATISTICHE FINALI
    // ============================================
    console.log('📊 Statistiche finali:');
    console.log('═══════════════════════════════════════════════════════════\n');
    
    // Utenti
    const totUtentiRegistrati = db.prepare("SELECT COUNT(*) as count FROM users WHERE role = 'user'").get() as any;
    console.log(`   👥 Utenti registrati: ${totUtentiRegistrati.count}`);
    
    // Stima utenti non registrati (basata sulle views senza user_id)
    const viewsSenzaUtente = db.prepare('SELECT COUNT(*) as count FROM ricette_visualizzazioni WHERE id_utente IS NULL').get() as any;
    const stimaUtentiNonReg = Math.floor(viewsSenzaUtente.count / 3); // Media 3 views per utente non registrato
    console.log(`   👤 Utenti non registrati (stimati): ~${stimaUtentiNonReg}\n`);
    
    // Valutazioni
    if (ricette.length > 0) {
      const totValutazioni = db.prepare('SELECT COUNT(*) as count FROM valutazioni').get() as any;
      const mediaVoti = db.prepare('SELECT AVG(voto) as media FROM valutazioni').get() as any;
      console.log(`   ⭐ Valutazioni totali: ${totValutazioni.count}`);
      console.log(`   📈 Voto medio: ${mediaVoti.media.toFixed(2)}/5\n`);
    }
    
    // Commenti
    if (ricette.length > 0) {
      const totCommenti = db.prepare('SELECT COUNT(*) as count FROM commenti').get() as any;
      console.log(`   💬 Commenti totali: ${totCommenti.count}\n`);
    }
    
    // Visualizzazioni
    if (ricette.length > 0) {
      const totViewsRicette = db.prepare('SELECT COUNT(*) as count FROM ricette_visualizzazioni').get() as any;
      const ricettaPiuVista = db.prepare(`
        SELECT r.titolo, COUNT(*) as views 
        FROM ricette_visualizzazioni rv
        JOIN ricette r ON rv.id_ricetta = r.id
        GROUP BY rv.id_ricetta
        ORDER BY views DESC
        LIMIT 1
      `).get() as any;
      
      console.log(`   👁 Visualizzazioni ricette: ${totViewsRicette.count}`);
      if (ricettaPiuVista) {
        console.log(`   🏆 Ricetta più visualizzata: "${ricettaPiuVista.titolo}" (${ricettaPiuVista.views} views)\n`);
      }
    }
    
    // Categorie
    if (categorie.length > 0) {
      const totViewsCategorie = db.prepare('SELECT COUNT(*) as count FROM categorie_visualizzazioni').get() as any;
      const categoriaPiuVista = db.prepare(`
        SELECT c.nome, COUNT(*) as views 
        FROM categorie_visualizzazioni cv
        JOIN categorie c ON cv.id_categoria = c.id
        GROUP BY cv.id_categoria
        ORDER BY views DESC
        LIMIT 1
      `).get() as any;
      
      console.log(`   📂 Visualizzazioni categorie: ${totViewsCategorie.count}`);
      if (categoriaPiuVista) {
        console.log(`   🏆 Categoria più visualizzata: "${categoriaPiuVista.nome}" (${categoriaPiuVista.views} views)\n`);
      }
    }
    
    // Occasioni speciali
    if (raccolte.length > 0) {
      const totViewsRaccolte = db.prepare('SELECT COUNT(*) as count FROM raccolte_visualizzazioni').get() as any;
      const raccoltaPiuVista = db.prepare(`
        SELECT r.nome, COUNT(*) as views 
        FROM raccolte_visualizzazioni rv
        JOIN raccolte r ON rv.id_raccolta = r.id
        GROUP BY rv.id_raccolta
        ORDER BY views DESC
        LIMIT 1
      `).get() as any;
      
      console.log(`   🎉 Visualizzazioni occasioni speciali: ${totViewsRaccolte.count}`);
      if (raccoltaPiuVista) {
        console.log(`   🏆 Occasione più visualizzata: "${raccoltaPiuVista.nome}" (${raccoltaPiuVista.views} views)\n`);
      }
    }
    
    // Ricette salvate
    if (ricette.length > 0) {
      const totRicetteSalvate = db.prepare('SELECT COUNT(*) as count FROM ricette_salvate').get() as any;
      const ricettaPiuSalvata = db.prepare(`
        SELECT r.titolo, COUNT(*) as saves 
        FROM ricette_salvate rs
        JOIN ricette r ON rs.id_ricetta = r.id
        GROUP BY rs.id_ricetta
        ORDER BY saves DESC
        LIMIT 1
      `).get() as any;
      
      console.log(`   💾 Ricette salvate totali: ${totRicetteSalvate.count}`);
      if (ricettaPiuSalvata) {
        console.log(`   🏆 Ricetta più salvata: "${ricettaPiuSalvata.titolo}" (${ricettaPiuSalvata.saves} salvataggi)\n`);
      }
    }
    
    // Strumenti
    if (strumenti.length > 0) {
      const totAcquisti = db.prepare('SELECT COUNT(*) as count FROM strumenti_acquisti').get() as any;
      const strumentoPiuAcquistato = db.prepare(`
        SELECT s.nome, COUNT(*) as acquisti 
        FROM strumenti_acquisti sa
        JOIN strumenti s ON sa.id_strumento = s.id
        GROUP BY sa.id_strumento
        ORDER BY acquisti DESC
        LIMIT 1
      `).get() as any;
      
      console.log(`   🛒 Acquisti strumenti totali: ${totAcquisti.count}`);
      if (strumentoPiuAcquistato) {
        console.log(`   🏆 Strumento più acquistato: "${strumentoPiuAcquistato.nome}" (${strumentoPiuAcquistato.acquisti} acquisti)\n`);
      }
    }

    console.log('═══════════════════════════════════════════════════════════');
    console.log('✅ Seed del database completato con successo!');
    console.log(`📅 Data allineamento: 1 Febbraio 2026\n`);

  } catch (error) {
    console.error('❌ Errore durante il seed:', error);
    throw error;
  } finally {
    db.close();
  }
}

// Esegui il seed
seedDatabase();
