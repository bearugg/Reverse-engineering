/**
 * Script per aggiungere la colonna deleted_at alla tabella commenti
 * Implementa la soft delete per i commenti
 */

const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.join(process.cwd(), 'database.sqlite');
const db = new Database(dbPath);

try {
  console.log('🔍 Verifico se la colonna deleted_at esiste...');
  
  const commentiColumns = db.pragma('table_info(commenti)');
  const hasDeletedAt = commentiColumns.some((col) => col.name === 'deleted_at');
  
  if (hasDeletedAt) {
    console.log('✅ La colonna deleted_at esiste già nella tabella commenti');
  } else {
    console.log('⚙️  Aggiungo la colonna deleted_at...');
    db.exec('ALTER TABLE commenti ADD COLUMN deleted_at DATETIME');
    console.log('✅ Colonna deleted_at aggiunta con successo');
  }
  
  // Verifica finale
  const finalColumns = db.pragma('table_info(commenti)');
  console.log('\n📋 Colonne attuali della tabella commenti:');
  finalColumns.forEach(col => {
    console.log(`   - ${col.name}`);
  });
  
  console.log('\n✨ Migrazione completata!');
  process.exit(0);
} catch (error) {
  console.error('❌ Errore durante la migrazione:', error);
  process.exit(1);
}
