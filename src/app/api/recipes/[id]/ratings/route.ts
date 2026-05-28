/**
 * API Route: /api/recipes/[id]/ratings
 * 
 * Gestisce le valutazioni delle ricette:
 * - GET: Recupera la media, il numero di voti e la valutazione dell'utente loggato
 * - POST: Salva o aggiorna la valutazione di un utente per una ricetta
 */

import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';

// GET - Recupera le valutazioni di una ricetta
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const recipeId = parseInt((await params).id);

    // Recupera la media e il numero di valutazioni
    const ratingStats = db.prepare(`
      SELECT 
        AVG(voto) as average,
        COUNT(*) as count
      FROM valutazioni
      WHERE id_ricetta = ?
    `).get(recipeId) as { average: number | null; count: number } | undefined;

    // Recupera la valutazione dell'utente loggato (se presente)
    const userIdHeader = request.headers.get('X-User-ID');
    let userRating = null;

    if (userIdHeader) {
      const userId = parseInt(userIdHeader);
      const userRatingRecord = db.prepare(`
        SELECT voto
        FROM valutazioni
        WHERE id_ricetta = ? AND id_utente = ?
      `).get(recipeId, userId) as { voto: number } | undefined;

      userRating = userRatingRecord?.voto || null;
    }

    // Ritorna i dati
    return NextResponse.json({
      average: ratingStats?.average ? Math.round(ratingStats.average * 100) / 100 : 0,
      count: ratingStats?.count || 0,
      userRating,
    });
  } catch (error) {
    console.error('Errore nel recupero delle valutazioni:', error);
    return NextResponse.json(
      { error: 'Errore nel recupero delle valutazioni' },
      { status: 500 }
    );
  }
}

// POST - Salva o aggiorna una valutazione
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const recipeId = parseInt((await params).id);
    const body = await request.json();

    const { voto, id_utente } = body;

    // Validazione input
    if (!voto || !id_utente || voto < 1 || voto > 5) {
      return NextResponse.json(
        { error: 'Dati non validi. Il voto deve essere tra 1 e 5' },
        { status: 400 }
      );
    }

    // Verifica che la ricetta esista
    const recipeExists = db.prepare(
      'SELECT id FROM ricette WHERE id = ?'
    ).get(recipeId);

    if (!recipeExists) {
      return NextResponse.json(
        { error: 'Ricetta non trovata' },
        { status: 404 }
      );
    }

    // Verifica che l'utente esista
    const userExists = db.prepare(
      'SELECT id FROM users WHERE id = ?'
    ).get(id_utente);

    if (!userExists) {
      return NextResponse.json(
        { error: 'Utente non trovato' },
        { status: 404 }
      );
    }

    // Controlla se l'utente ha già votato
    const existingRating = db.prepare(`
      SELECT id FROM valutazioni
      WHERE id_ricetta = ? AND id_utente = ?
    `).get(recipeId, id_utente);

    if (existingRating) {
      // Aggiorna la valutazione esistente
      db.prepare(`
        UPDATE valutazioni
        SET voto = ?, updated_at = CURRENT_TIMESTAMP
        WHERE id_ricetta = ? AND id_utente = ?
      `).run(voto, recipeId, id_utente);
    } else {
      // Inserisce una nuova valutazione
      db.prepare(`
        INSERT INTO valutazioni (id_ricetta, id_utente, voto)
        VALUES (?, ?, ?)
      `).run(recipeId, id_utente, voto);
    }

    // Recupera la media aggiornata
    const updatedStats = db.prepare(`
      SELECT 
        AVG(voto) as average,
        COUNT(*) as count
      FROM valutazioni
      WHERE id_ricetta = ?
    `).get(recipeId) as { average: number; count: number };

    return NextResponse.json({
      success: true,
      average: Math.round(updatedStats.average * 100) / 100,
      count: updatedStats.count,
    });
  } catch (error) {
    console.error('Errore nel salvataggio della valutazione:', error);
    return NextResponse.json(
      { error: 'Errore nel salvataggio della valutazione' },
      { status: 500 }
    );
  }
}
