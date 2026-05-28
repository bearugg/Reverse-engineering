/**
 * Database SQLite - Configurazione e connessione
 * Questo file gestisce la connessione al database SQLite locale
 * e crea le tabelle necessarie se non esistono
 * 
 * Schema: Utenti, Ricette, Categorie, Passaggi, Strumenti, etc.
 */

import Database from 'better-sqlite3';
import bcrypt from 'bcryptjs';
import path from 'path';

// Percorso del file database nella root del progetto
const dbPath = path.join(process.cwd(), 'database.sqlite');

// Connessione al database SQLite
const db = new Database(dbPath);

// Abilita le foreign keys per integrità referenziale
db.pragma('foreign_keys = ON');

/**
 * Inizializza il database creando le tabelle necessarie
 * Viene chiamata all'avvio dell'applicazione
 */
export function initializeDatabase() {
  // ============================================
  // TABELLA: Users (Utenti - normali e admin)
  // ============================================
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      nome TEXT NOT NULL,
      cognome TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role TEXT DEFAULT 'user' CHECK(role IN ('user', 'admin')),
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Migrazione: aggiungi colonne per soft delete se mancanti
  try {
    const usersColumns = db.pragma('table_info(users)') as { name: string }[];
    const hasIsDeleted = usersColumns.some((col) => col.name === 'is_deleted');
    const hasDeletedAt = usersColumns.some((col) => col.name === 'deleted_at');
    if (!hasIsDeleted) {
      db.exec("ALTER TABLE users ADD COLUMN is_deleted INTEGER DEFAULT 0");
      console.log('✓ Colonna is_deleted aggiunta a users');
    }
    if (!hasDeletedAt) {
      db.exec("ALTER TABLE users ADD COLUMN deleted_at DATETIME");
      console.log('✓ Colonna deleted_at aggiunta a users');
    }
  } catch (error) {
    // Ignora se le colonne esistono già
  }

  // ============================================
  // TABELLA: Categorie (categorie di ricette)
  // ============================================
  db.exec(`
    CREATE TABLE IF NOT EXISTS categorie (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome TEXT UNIQUE NOT NULL,
      descrizione TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // ============================================
  // TABELLA: Ricette (ricette principali)
  // ============================================
  db.exec(`
    CREATE TABLE IF NOT EXISTS ricette (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      titolo TEXT NOT NULL,
      descrizione TEXT,
      presentazione TEXT,
      id_categoria INTEGER NOT NULL,
      difficolta TEXT CHECK(difficolta IN ('facile', 'media', 'difficile')),
      porzioni INTEGER,
      tempo_preparazione INTEGER,
      tempo_cottura INTEGER,
      tempo_riposo INTEGER,
      autore TEXT,
      immagine TEXT,
      numero_ingredienti INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (id_categoria) REFERENCES categorie(id) ON DELETE SET NULL
    )
  `);

  // ============================================
  // TABELLA: Passaggi (step di preparazione)
  // ============================================
  db.exec(`
    CREATE TABLE IF NOT EXISTS passaggi (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      id_ricetta INTEGER NOT NULL,
      numero_passaggio INTEGER NOT NULL,
      descrizione TEXT NOT NULL,
      tempo_minuti INTEGER,
      immagine TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (id_ricetta) REFERENCES ricette(id) ON DELETE CASCADE,
      UNIQUE(id_ricetta, numero_passaggio)
    )
  `);

  // Aggiungi colonna immagine se non esiste (per database esistenti)
  try {
    const columns = db.pragma('table_info(passaggi)') as { name: string }[];
    const hasImmagine = columns.some((col) => col.name === 'immagine');
    if (!hasImmagine) {
      db.exec('ALTER TABLE passaggi ADD COLUMN immagine TEXT');
      console.log('✓ Colonna immagine aggiunta a passaggi');
    }
  } catch (error) {
    // Ignora se la colonna esiste già
  }

  // Aggiungi colonna numero_ingredienti se non esiste
  try {
    const ricetteColumns = db.pragma('table_info(ricette)') as { name: string }[];
    const hasPresentazione = ricetteColumns.some((col) => col.name === 'presentazione');
    const hasNumeroIngredienti = ricetteColumns.some((col) => col.name === 'numero_ingredienti');
    if (!hasPresentazione) {
      db.exec('ALTER TABLE ricette ADD COLUMN presentazione TEXT');
      console.log('✓ Colonna presentazione aggiunta a ricette');
    }
    if (!hasNumeroIngredienti) {
      db.exec('ALTER TABLE ricette ADD COLUMN numero_ingredienti INTEGER DEFAULT 0');
      console.log('✓ Colonna numero_ingredienti aggiunta a ricette');
    }
  } catch (error) {
    // Ignora se la colonna esiste già
  }

  // ============================================
  // TABELLA: Ingredienti
  // ============================================
  db.exec(`
    CREATE TABLE IF NOT EXISTS ingredienti (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      id_ricetta INTEGER NOT NULL,
      nome TEXT NOT NULL,
      quantita REAL,
      unita_misura TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (id_ricetta) REFERENCES ricette(id) ON DELETE CASCADE
    )
  `);

  // ============================================
  // TABELLA: Strumenti (attrezzi consigliati)
  // ============================================
  db.exec(`
    CREATE TABLE IF NOT EXISTS strumenti (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome TEXT UNIQUE NOT NULL,
      descrizione TEXT,
      immagine TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Aggiungi colonna immagine se non esiste (per database esistenti)
  try {
    const strumentiColumns = db.pragma('table_info(strumenti)') as { name: string }[];
    const hasImmagine = strumentiColumns.some((col) => col.name === 'immagine');
    const hasPrezzo = strumentiColumns.some((col) => col.name === 'prezzo');
    if (!hasImmagine) {
      db.exec('ALTER TABLE strumenti ADD COLUMN immagine TEXT');
      console.log('✓ Colonna immagine aggiunta a strumenti');
    }
    if (!hasPrezzo) {
      db.exec('ALTER TABLE strumenti ADD COLUMN prezzo REAL');
      console.log('✓ Colonna prezzo aggiunta a strumenti');
    }
  } catch (error) {
    // Ignora se la colonna esiste già
  }

  // ============================================
  // TABELLA: Ricette_Strumenti (relazione N:N)
  // ============================================
  db.exec(`
    CREATE TABLE IF NOT EXISTS ricette_strumenti (
      id_ricetta INTEGER NOT NULL,
      id_strumento INTEGER NOT NULL,
      PRIMARY KEY (id_ricetta, id_strumento),
      FOREIGN KEY (id_ricetta) REFERENCES ricette(id) ON DELETE CASCADE,
      FOREIGN KEY (id_strumento) REFERENCES strumenti(id) ON DELETE CASCADE
    )
  `);

  // ============================================
  // TABELLA: Ricette_Visualizzazioni (tracking views)
  // ============================================
  db.exec(`
    CREATE TABLE IF NOT EXISTS ricette_visualizzazioni (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      id_ricetta INTEGER NOT NULL,
      id_utente INTEGER,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (id_ricetta) REFERENCES ricette(id) ON DELETE CASCADE,
      FOREIGN KEY (id_utente) REFERENCES users(id) ON DELETE SET NULL
    )
  `);

  // ============================================
  // TABELLA: Categorie_Visualizzazioni (tracking views)
  // ============================================
  db.exec(`
    CREATE TABLE IF NOT EXISTS categorie_visualizzazioni (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      id_categoria INTEGER NOT NULL,
      id_utente INTEGER,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (id_categoria) REFERENCES categorie(id) ON DELETE CASCADE,
      FOREIGN KEY (id_utente) REFERENCES users(id) ON DELETE SET NULL
    )
  `);

  // ============================================
  // TABELLA: Raccolte_Visualizzazioni (tracking views)
  // ============================================
  db.exec(`
    CREATE TABLE IF NOT EXISTS raccolte_visualizzazioni (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      id_raccolta INTEGER NOT NULL,
      id_utente INTEGER,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (id_raccolta) REFERENCES raccolte(id) ON DELETE CASCADE,
      FOREIGN KEY (id_utente) REFERENCES users(id) ON DELETE SET NULL
    )
  `);

  // ============================================
  // TABELLA: Strumenti_Acquisti (tracking acquisti)
  // ============================================
  db.exec(`
    CREATE TABLE IF NOT EXISTS strumenti_acquisti (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      id_strumento INTEGER NOT NULL,
      id_utente INTEGER,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (id_strumento) REFERENCES strumenti(id) ON DELETE CASCADE,
      FOREIGN KEY (id_utente) REFERENCES users(id) ON DELETE SET NULL
    )
  `);

  // ============================================
  // TABELLA: Ricette_Salvate (preferiti utenti)
  // ============================================
  db.exec(`
    CREATE TABLE IF NOT EXISTS ricette_salvate (
      id_utente INTEGER NOT NULL,
      id_ricetta INTEGER NOT NULL,
      data_salvataggio DATETIME DEFAULT CURRENT_TIMESTAMP,
      note TEXT,
      PRIMARY KEY (id_utente, id_ricetta),
      FOREIGN KEY (id_utente) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (id_ricetta) REFERENCES ricette(id) ON DELETE CASCADE
    )
  `);

  // Aggiungi colonna note se non esiste (per database esistenti)
  try {
    const columns = db.pragma('table_info(ricette_salvate)') as { name: string }[];
    const hasNote = columns.some((col) => col.name === 'note');
    if (!hasNote) {
      db.exec('ALTER TABLE ricette_salvate ADD COLUMN note TEXT');
      console.log('✓ Colonna "note" aggiunta a ricette_salvate');
    }
  } catch (error) {
    console.log('Colonna "note" già presente in ricette_salvate');
  }

  // ============================================
  // TABELLA: Raccolte (collezioni personalizzate di ricette)
  // NOTA: Completamente separate dalle CATEGORIE (che sono per le ricette: Primi, Secondi, ecc.)
  // Struttura gerarchica:
  // - Raccolte senza id_raccolta_padre = RACCOLTE PRINCIPALI (es: "Idee per...", "Occasioni speciali")
  // - Raccolte con id_raccolta_padre = SOTTORACCOLTE (es: "Aperitivo" dentro "Idee per...")
  // ============================================
  db.exec(`
    CREATE TABLE IF NOT EXISTS raccolte (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome TEXT UNIQUE NOT NULL,
      descrizione TEXT,
      id_raccolta_padre INTEGER,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (id_raccolta_padre) REFERENCES raccolte(id) ON DELETE CASCADE
    )
  `);

  // Migrazione: rinomina id_categoria_padre -> id_raccolta_padre se necessario
  try {
    const raccolteColumns = db.pragma('table_info(raccolte)') as { name: string }[];
    const hasCategoriaPadre = raccolteColumns.some((col) => col.name === 'id_categoria_padre');
    const hasRaccoltaPadre = raccolteColumns.some((col) => col.name === 'id_raccolta_padre');
    
    // Se esiste id_categoria_padre, rinominalo in id_raccolta_padre (più appropriato)
    if (hasCategoriaPadre && !hasRaccoltaPadre) {
      console.log('⚠ Migrazione: rinominazione id_categoria_padre -> id_raccolta_padre...');
      
      // Backup dei dati usando la colonna vecchia
      const oldData = db.prepare('SELECT id, nome, descrizione, id_categoria_padre FROM raccolte').all() as any[];
      
      // Ricrea tabella con nome campo corretto
      db.exec('DROP TABLE IF EXISTS raccolte');
      db.exec(`
        CREATE TABLE raccolte (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          nome TEXT UNIQUE NOT NULL,
          descrizione TEXT,
          id_raccolta_padre INTEGER,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (id_raccolta_padre) REFERENCES raccolte(id) ON DELETE CASCADE
        )
      `);
      
      // Ripristina dati con la nuova colonna
      if (oldData.length > 0) {
        const stmt = db.prepare('INSERT INTO raccolte (id, nome, descrizione, id_raccolta_padre) VALUES (?, ?, ?, ?)');
        oldData.forEach(row => {
          stmt.run(row.id, row.nome, row.descrizione, row.id_categoria_padre || null);
        });
      }
      
      console.log('✓ Campo rinominato: id_categoria_padre -> id_raccolta_padre');
    }
  } catch (error) {
    // Ignora errori di migrazione, la tabella è già nel formato corretto
  }

  // ============================================
  // TABELLA: Ricette_Raccolte (relazione N:N)
  // ============================================
  db.exec(`
    CREATE TABLE IF NOT EXISTS ricette_raccolte (
      id_ricetta INTEGER NOT NULL,
      id_raccolta INTEGER NOT NULL,
      PRIMARY KEY (id_ricetta, id_raccolta),
      FOREIGN KEY (id_ricetta) REFERENCES ricette(id) ON DELETE CASCADE,
      FOREIGN KEY (id_raccolta) REFERENCES raccolte(id) ON DELETE CASCADE
    )
  `);

  // ============================================
  // TABELLA: Commenti (commenti degli utenti sulle ricette)
  // ============================================
  db.exec(`
    CREATE TABLE IF NOT EXISTS commenti (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      id_ricetta INTEGER NOT NULL,
      id_utente INTEGER NOT NULL,
      parent_id INTEGER,
      nome_utente TEXT NOT NULL,
      testo TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      deleted_at DATETIME,
      FOREIGN KEY (id_ricetta) REFERENCES ricette(id) ON DELETE CASCADE,
      FOREIGN KEY (id_utente) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (parent_id) REFERENCES commenti(id) ON DELETE CASCADE
    )
  `);

  // Aggiungi colonna parent_id se non esiste (per database esistenti)
  try {
    const commentiColumns = db.pragma('table_info(commenti)') as { name: string }[];
    const hasParentId = commentiColumns.some((col) => col.name === 'parent_id');
    if (!hasParentId) {
      db.exec('ALTER TABLE commenti ADD COLUMN parent_id INTEGER');
      console.log('✓ Colonna parent_id aggiunta a commenti');
    }
    // Aggiungi colonna deleted_at se non esiste (per database esistenti)
    const hasDeletedAt = commentiColumns.some((col) => col.name === 'deleted_at');
    if (!hasDeletedAt) {
      db.exec('ALTER TABLE commenti ADD COLUMN deleted_at DATETIME');
      console.log('✓ Colonna deleted_at aggiunta a commenti');
    }
  } catch (error) {
    // Ignora se la colonna esiste già
  }

  // ============================================
  // TABELLA: Valutazioni (ratings delle ricette)
  // ============================================
  db.exec(`
    CREATE TABLE IF NOT EXISTS valutazioni (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      id_ricetta INTEGER NOT NULL,
      id_utente INTEGER NOT NULL,
      voto INTEGER NOT NULL CHECK(voto >= 1 AND voto <= 5),
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(id_ricetta, id_utente),
      FOREIGN KEY (id_ricetta) REFERENCES ricette(id) ON DELETE CASCADE,
      FOREIGN KEY (id_utente) REFERENCES users(id) ON DELETE CASCADE
    )
  `);

  // ============================================
  // Inserisci categorie e raccolte predefinite
  // ============================================
  try {
    // Verifica se le raccolte predefinite esistono già controllando più raccolte
    const ideePerExists = db.prepare("SELECT id FROM raccolte WHERE LOWER(nome) = LOWER('Idee per') AND id_raccolta_padre IS NULL").get();
    const occasioniExists = db.prepare("SELECT id FROM raccolte WHERE LOWER(nome) = LOWER('Occasioni speciali') AND id_raccolta_padre IS NULL").get();
    const pronteInExists = db.prepare("SELECT id FROM raccolte WHERE LOWER(nome) = LOWER('Pronte in') AND id_raccolta_padre IS NULL").get();
    
    // Crea solo se NON esistono già
    if (!ideePerExists || !occasioniExists || !pronteInExists) {
      // Crea CATEGORIE principali
      const ideePerResult = db.prepare('INSERT INTO raccolte (nome, descrizione, id_raccolta_padre) VALUES (?, ?, ?)')
        .run('Idee per', 'Idee per diverse occasioni', null);
      const occasioniResult = db.prepare('INSERT INTO raccolte (nome, descrizione, id_raccolta_padre) VALUES (?, ?, ?)')
        .run('Occasioni speciali', 'Ricette per occasioni speciali', null);
      const pronteInResult = db.prepare('INSERT INTO raccolte (nome, descrizione, id_raccolta_padre) VALUES (?, ?, ?)')
        .run('Pronte in', 'Ricette in base al tempo di preparazione', null);
      const senzaResult = db.prepare('INSERT INTO raccolte (nome, descrizione, id_raccolta_padre) VALUES (?, ?, ?)')
        .run('Ricette senza', 'Ricette senza determinati ingredienti', null);
      const vegetarianeResult = db.prepare('INSERT INTO raccolte (nome, descrizione, id_raccolta_padre) VALUES (?, ?, ?)')
        .run('Vegetariane', 'Ricette vegetariane', null);

      // Crea RACCOLTE sotto "Idee per"
      db.prepare('INSERT INTO raccolte (nome, descrizione, id_raccolta_padre) VALUES (?, ?, ?)')
        .run('Colazione', 'Idee per colazione', ideePerResult.lastInsertRowid);
      db.prepare('INSERT INTO raccolte (nome, descrizione, id_raccolta_padre) VALUES (?, ?, ?)')
        .run('Buffet', 'Idee per buffet', ideePerResult.lastInsertRowid);
      db.prepare('INSERT INTO raccolte (nome, descrizione, id_raccolta_padre) VALUES (?, ?, ?)')
        .run('Aperitivo', 'Idee per aperitivo', ideePerResult.lastInsertRowid);

      // Crea RACCOLTE sotto "Occasioni speciali"
      db.prepare('INSERT INTO raccolte (nome, descrizione, id_raccolta_padre) VALUES (?, ?, ?)')
        .run('Natale', 'Ricette per Natale', occasioniResult.lastInsertRowid);
      db.prepare('INSERT INTO raccolte (nome, descrizione, id_raccolta_padre) VALUES (?, ?, ?)')
        .run('Pasqua', 'Ricette per Pasqua', occasioniResult.lastInsertRowid);
      db.prepare('INSERT INTO raccolte (nome, descrizione, id_raccolta_padre) VALUES (?, ?, ?)')
        .run('Carnevale', 'Ricette per Carnevale', occasioniResult.lastInsertRowid);

      // Crea RACCOLTE sotto "Pronte in"
      db.prepare('INSERT INTO raccolte (nome, descrizione, id_raccolta_padre) VALUES (?, ?, ?)')
        .run('Meno di 30 minuti', 'Ricette pronte in meno di 30 minuti', pronteInResult.lastInsertRowid);
      db.prepare('INSERT INTO raccolte (nome, descrizione, id_raccolta_padre) VALUES (?, ?, ?)')
        .run('Pronte in 1 ora', 'Ricette pronte in 1 ora', pronteInResult.lastInsertRowid);

      // Crea RACCOLTE sotto "Ricette senza"
      db.prepare('INSERT INTO raccolte (nome, descrizione, id_raccolta_padre) VALUES (?, ?, ?)')
        .run('Senza lattosio', 'Ricette senza lattosio', senzaResult.lastInsertRowid);
      db.prepare('INSERT INTO raccolte (nome, descrizione, id_raccolta_padre) VALUES (?, ?, ?)')
        .run('Senza glutine', 'Ricette senza glutine', senzaResult.lastInsertRowid);

      // Crea RACCOLTE sotto "Vegetariane"
      db.prepare('INSERT INTO raccolte (nome, descrizione, id_raccolta_padre) VALUES (?, ?, ?)')
        .run('Senza carne', 'Ricette senza carne', vegetarianeResult.lastInsertRowid);

      console.log('✓ Categorie e raccolte predefinite create con successo');
    }
  } catch (error) {
    console.error('Errore creazione categorie/raccolte:', error);
  }

  // Account admin locale: creato solo se configurato nelle variabili ambiente.
  try {
    const adminUsername = process.env.ADMIN_USERNAME;
    const adminPassword = process.env.ADMIN_PASSWORD;
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@example.local';

    if (adminUsername && adminPassword) {
      const hashedPassword = bcrypt.hashSync(adminPassword, 10);
      const adminExists = db.prepare('SELECT id FROM users WHERE username = ?').get(adminUsername);

      if (!adminExists) {
        db.prepare(`
          INSERT INTO users (username, nome, cognome, email, password, role)
          VALUES (?, ?, ?, ?, ?, ?)
        `).run(adminUsername, 'Admin', 'Locale', adminEmail, hashedPassword, 'admin');
      } else {
        db.prepare(`
          UPDATE users
          SET nome = ?, cognome = ?, email = ?, password = ?, role = ?
          WHERE username = ?
        `).run('Admin', 'Locale', adminEmail, hashedPassword, 'admin', adminUsername);
      }
    }
  } catch (error) {
    console.error('Errore creazione admin:', error);
  }

}

// Inizializza il database al primo import
initializeDatabase();

export default db;
