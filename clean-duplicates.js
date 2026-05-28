const Database = require('better-sqlite3');
const db = new Database('./database.sqlite');

console.log('=== PULIZIA DUPLICATI RACCOLTE ===\n');

// Lista delle raccolte duplicate da rimuovere (quelle con ID più alti)
const duplicatesToRemove = [53, 54, 55, 56, 57]; // ID delle raccolte duplicate create dopo

try {
  db.exec('BEGIN TRANSACTION');
  
  for (const id of duplicatesToRemove) {
    // Prima rimuovi le associazioni
    const deleteAssociations = db.prepare('DELETE FROM ricette_raccolte WHERE id_raccolta = ?');
    const assocResult = deleteAssociations.run(id);
    console.log(`Rimosse ${assocResult.changes} associazioni per raccolta ID ${id}`);
    
    // Poi rimuovi la raccolta
    const deleteRaccolta = db.prepare('DELETE FROM raccolte WHERE id = ?');
    const result = deleteRaccolta.run(id);
    if (result.changes > 0) {
      console.log(`✓ Rimossa raccolta duplicata ID ${id}`);
    }
  }
  
  db.exec('COMMIT');
  console.log('\n✓ Pulizia completata con successo!');
  
  console.log('\n=== RACCOLTE PRINCIPALI RIMASTE ===');
  const raccolte = db.prepare('SELECT id, nome, id_raccolta_padre FROM raccolte WHERE id_raccolta_padre IS NULL ORDER BY id').all();
  console.log(raccolte);
  
} catch (error) {
  db.exec('ROLLBACK');
  console.error('Errore durante la pulizia:', error.message);
} finally {
  db.close();
}
