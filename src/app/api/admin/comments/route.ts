import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';

/**
 * API Route: /api/admin/comments
 * Gestisce tutti i commenti per l'admin
 */

/**
 * GET - Recupera tutti i commenti della piattaforma
 */
export async function GET() {
  try {
    // Recupera tutti i commenti con informazioni sulla ricetta (escludendo quelli cancellati logicamente)
    const comments = db.prepare(`
      SELECT 
        c.id,
        c.id_ricetta,
        c.id_utente,
        c.parent_id,
        c.nome_utente,
        c.testo,
        c.created_at,
        r.titolo as ricetta_titolo,
        u.username as utente_username
      FROM commenti c
      INNER JOIN ricette r ON c.id_ricetta = r.id
      LEFT JOIN users u ON c.id_utente = u.id
      WHERE c.deleted_at IS NULL
      ORDER BY c.created_at DESC
    `).all();

    return NextResponse.json(comments);
  } catch (error) {
    console.error('Errore recupero commenti:', error);
    return NextResponse.json(
      { error: 'Errore nel recupero dei commenti' },
      { status: 500 }
    );
  }
}

/**
 * DELETE - Elimina un commento specifico
 */
export async function DELETE(request: NextRequest) {
  try {
    const body = await request.json();
    const { id } = body;

    if (!id) {
      return NextResponse.json(
        { error: 'ID commento mancante' },
        { status: 400 }
      );
    }

    // Verifica che il commento esista e non sia già stato cancellato
    const comment = db.prepare('SELECT id FROM commenti WHERE id = ? AND deleted_at IS NULL').get(id) as { id: number } | undefined;
    
    if (!comment) {
      return NextResponse.json(
        { error: 'Commento non trovato' },
        { status: 404 }
      );
    }

    // Soft delete: marca il commento come eliminato senza cancellarlo dal database
    const now = new Date().toISOString().replace('T', ' ').slice(0, 19);
    db.prepare('UPDATE commenti SET deleted_at = ? WHERE id = ?').run(now, id);

    return NextResponse.json({ success: true, message: 'Commento eliminato con successo' });
  } catch (error) {
    console.error('Errore eliminazione commento:', error);
    return NextResponse.json(
      { error: 'Errore nell\'eliminazione del commento' },
      { status: 500 }
    );
  }
}
