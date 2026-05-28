/**
 * API Route: /api/recipes/[id]/comments
 * Gestisce i commenti delle ricette
 */

import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';

/**
 * GET - Recupera tutti i commenti di una ricetta
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const recipeId = parseInt((await params).id, 10);
    
    if (isNaN(recipeId)) {
      return NextResponse.json({ error: 'ID ricetta non valido' }, { status: 400 });
    }

    // Recupera tutti i commenti della ricetta ordinati per data (più recenti prima)
    // Esclude i commenti cancellati logicamente (deleted_at IS NOT NULL)
    const comments = db.prepare(`
      SELECT 
        c.id,
        c.id_ricetta,
        c.id_utente,
        c.parent_id,
        c.nome_utente,
        c.testo,
        c.created_at,
        u.role AS ruolo
      FROM commenti c
      LEFT JOIN users u ON c.id_utente = u.id
      WHERE c.id_ricetta = ? AND c.deleted_at IS NULL
      ORDER BY c.created_at DESC
    `).all(recipeId);

    return NextResponse.json(comments);
  } catch (error) {
    console.error('Errore recupero commenti:', error);
    return NextResponse.json({ error: 'Errore del server' }, { status: 500 });
  }
}

/**
 * POST - Aggiunge un nuovo commento ad una ricetta
 */
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const recipeId = parseInt((await params).id, 10);
    
    if (isNaN(recipeId)) {
      return NextResponse.json({ error: 'ID ricetta non valido' }, { status: 400 });
    }

    const body = await request.json();
    const { id_utente, nome_utente, testo, parent_id } = body;

    // Validazione
    if (!id_utente || !nome_utente || !testo) {
      return NextResponse.json(
        { error: 'Dati mancanti: id_utente, nome_utente e testo sono obbligatori' },
        { status: 400 }
      );
    }

    if (testo.trim().length === 0) {
      return NextResponse.json(
        { error: 'Il commento non può essere vuoto' },
        { status: 400 }
      );
    }

    // Verifica che la ricetta esista
    const recipeExists = db.prepare('SELECT id FROM ricette WHERE id = ?').get(recipeId);
    if (!recipeExists) {
      return NextResponse.json({ error: 'Ricetta non trovata' }, { status: 404 });
    }

    // Verifica che l'utente esista
    const userExists = db.prepare('SELECT id FROM users WHERE id = ?').get(id_utente);
    if (!userExists) {
      return NextResponse.json({ error: 'Utente non trovato' }, { status: 404 });
    }

    // Se è una risposta, verifica che il commento padre esista sulla stessa ricetta (e non sia cancellato)
    if (parent_id) {
      const parent = db.prepare('SELECT id, id_ricetta FROM commenti WHERE id = ? AND deleted_at IS NULL').get(parent_id) as { id: number; id_ricetta: number } | undefined;
      // Il commento padre deve esistere e appartenere alla stessa ricetta
      if (!parent || parent.id_ricetta !== recipeId) {
        return NextResponse.json({ error: 'Commento di risposta non valido' }, { status: 400 });
      }
    }

    // Inserisci il commento
    const result = db.prepare(`
      INSERT INTO commenti (id_ricetta, id_utente, parent_id, nome_utente, testo)
      VALUES (?, ?, ?, ?, ?)
    `).run(recipeId, id_utente, parent_id ?? null, nome_utente, testo.trim());

    // Recupera il commento appena creato
    const newComment = db.prepare(`
      SELECT 
        c.id,
        c.id_ricetta,
        c.id_utente,
        c.parent_id,
        c.nome_utente,
        c.testo,
        c.created_at,
        u.role AS ruolo
      FROM commenti c
      LEFT JOIN users u ON c.id_utente = u.id
      WHERE c.id = ?
    `).get(result.lastInsertRowid);

    // Aggiorna la data di aggiornamento della ricetta per riflettere l'attività recente
    db.prepare(`
      UPDATE ricette 
      SET updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(recipeId);

    return NextResponse.json(newComment, { status: 201 });
  } catch (error) {
    console.error('Errore aggiunta commento:', error);
    return NextResponse.json({ error: 'Errore del server' }, { status: 500 });
  }
}

/**
 * DELETE - Elimina un commento
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const recipeId = parseInt((await params).id, 10);
    
    if (isNaN(recipeId)) {
      return NextResponse.json({ error: 'ID ricetta non valido' }, { status: 400 });
    }

    const body = await request.json();
    const { comment_id, id_utente } = body;

    // Validazione
    if (!comment_id || !id_utente) {
      return NextResponse.json(
        { error: 'Dati mancanti: comment_id e id_utente sono obbligatori' },
        { status: 400 }
      );
    }

    // Recupera il commento (se non è già stato cancellato)
    const comment = db.prepare(`
      SELECT c.id, c.id_utente, c.id_ricetta
      FROM commenti c
      WHERE c.id = ? AND c.deleted_at IS NULL
    `).get(comment_id) as { id: number; id_utente: number; id_ricetta: number } | undefined;

    if (!comment) {
      return NextResponse.json({ error: 'Commento non trovato' }, { status: 404 });
    }

    // Verifica che il commento appartenga alla ricetta corretta
    if (comment.id_ricetta !== recipeId) {
      return NextResponse.json({ error: 'Commento non appartiene a questa ricetta' }, { status: 400 });
    }

    // Recupera l'utente per verificare se è admin
    const user = db.prepare('SELECT role FROM users WHERE id = ?').get(id_utente) as { role: string } | undefined;
    
    if (!user) {
      return NextResponse.json({ error: 'Utente non trovato' }, { status: 404 });
    }

    // Verifica permessi: l'utente deve essere il proprietario del commento O un admin
    const isOwner = comment.id_utente === id_utente;
    const isAdmin = user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return NextResponse.json(
        { error: 'Non hai i permessi per eliminare questo commento' },
        { status: 403 }
      );
    }

    // Soft delete: marca il commento come eliminato senza cancellarlo dal database
    const now = new Date().toISOString().replace('T', ' ').slice(0, 19);
    db.prepare('UPDATE commenti SET deleted_at = ? WHERE id = ?').run(now, comment_id);

    return NextResponse.json({ success: true, message: 'Commento eliminato con successo' });
  } catch (error) {
    console.error('Errore eliminazione commento:', error);
    return NextResponse.json({ error: 'Errore del server' }, { status: 500 });
  }
}
