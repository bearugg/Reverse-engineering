import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';

/**
 * API Route: /api/admin/users
 * Gestisce gli utenti per l'admin
 */

/**
 * DELETE - Elimina un utente specifico
 */
export async function DELETE(request: NextRequest) {
  try {
    const body = await request.json();
    const { id } = body;

    if (!id) {
      return NextResponse.json(
        { error: 'ID utente mancante' },
        { status: 400 }
      );
    }

    // Verifica che l'utente esista
    const user = db.prepare('SELECT id FROM users WHERE id = ?').get(id) as { id: number } | undefined;
    
    if (!user) {
      return NextResponse.json(
        { error: 'Utente non trovato' },
        { status: 404 }
      );
    }

    // Elimina tutti i dati correlati all'utente
    // 1. Elimina i commenti dell'utente
    db.prepare('DELETE FROM commenti WHERE id_utente = ?').run(id);
    
    // 2. Elimina le valutazioni dell'utente
    db.prepare('DELETE FROM valutazioni WHERE id_utente = ?').run(id);
    
    // 3. Elimina le ricette salvate dall'utente
    db.prepare('DELETE FROM ricette_salvate WHERE id_utente = ?').run(id);
    
    // 4. Elimina l'utente (hard delete)
    db.prepare('DELETE FROM users WHERE id = ?').run(id);

    return NextResponse.json({ success: true, message: 'Utente eliminato con successo' });
  } catch (error) {
    console.error('Errore eliminazione utente:', error);
    return NextResponse.json(
      { error: 'Errore nell\'eliminazione dell\'utente' },
      { status: 500 }
    );
  }
}
