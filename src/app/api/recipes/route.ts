/**
 * Route API: Ricette CRUD
 * Endpoints:
 * - GET /api/recipes - Ottiene tutte le ricette (con dettagli essenziali)
 * - POST /api/recipes - Crea una nuova ricetta
 * - DELETE /api/recipes - Elimina una ricetta (richiede id nel body)
 * Nota: Per i dettagli completi di una singola ricetta, utilizzare GET /api/recipes/:id
 */

import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';

/**
 * GET - Ottiene tutte le ricette
 */
export async function GET(request: NextRequest) {
  try {
    // COALESCE per gestire valori nulli e garantire che tempo_totale e numero_ingredienti siano sempre numerici
    const recipes = db.prepare(`
      SELECT 
        r.id,
        r.titolo,
        r.difficolta,
        r.porzioni,
        r.presentazione,
        COALESCE(r.tempo_preparazione, 0) + 
        COALESCE(r.tempo_cottura, 0) + 
        COALESCE(r.tempo_riposo, 0) AS tempo_totale,
        COALESCE(r.numero_ingredienti, (
          SELECT COUNT(*) FROM ingredienti i WHERE i.id_ricetta = r.id
        ), 0) AS numero_ingredienti,
        c.nome AS categoria,
        r.id_categoria,
        r.autore,
        r.immagine,
        r.created_at,
        (SELECT COUNT(*) FROM commenti WHERE id_ricetta = r.id AND deleted_at IS NULL) AS commenti,
        (SELECT AVG(voto) FROM valutazioni WHERE id_ricetta = r.id) AS rating
      FROM ricette r
      LEFT JOIN categorie c ON r.id_categoria = c.id
      ORDER BY r.created_at DESC
    `).all();

    return NextResponse.json(recipes);

  } catch (error) {
    console.error('Errore GET ricette:', error);
    return NextResponse.json(
      { error: 'Errore nel recupero ricette' },
      { status: 500 }
    );
  }
}

/**
 * POST - Crea una nuova ricetta
 */
export async function POST(request: NextRequest) {
  try {
    const {
      titolo,
      descrizione,
      id_categoria,
      difficolta,
      porzioni,
      tempo_preparazione,
      tempo_cottura,
      tempo_riposo,
      autore,
      immagine,
      presentazione,
      numero_ingredienti
    } = await request.json();

    // Validazione
    if (!titolo || !id_categoria) {
      return NextResponse.json(
        { error: 'Titolo e categoria sono obbligatori' },
        { status: 400 }
      );
    }

    if (!Number.isFinite(numero_ingredienti) || numero_ingredienti <= 0) {
      return NextResponse.json(
        { error: 'Almeno un ingrediente è obbligatorio' },
        { status: 400 }
      );
    }

    // Inserisci la ricetta
    const result = db.prepare(`
      INSERT INTO ricette (
        titolo, descrizione, presentazione, id_categoria, difficolta, 
        porzioni, tempo_preparazione, tempo_cottura, 
        tempo_riposo, autore, immagine, numero_ingredienti
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      titolo,
      descrizione || null,
      presentazione || null,
      id_categoria,
      difficolta || null,
      porzioni || null,
      tempo_preparazione || 0,
      tempo_cottura || 0,
      tempo_riposo || 0,
      autore || null,
      immagine || null,
      Number.isFinite(numero_ingredienti) ? numero_ingredienti : 0
    );

    return NextResponse.json({
      success: true,
      id: result.lastInsertRowid,
      message: 'Ricetta creata con successo'
    }, { status: 201 });

  } catch (error) {
    console.error('Errore POST ricetta:', error);
    return NextResponse.json(
      { error: 'Errore nella creazione ricetta' },
      { status: 500 }
    );
  }
}

/**
 * DELETE - Elimina una ricetta
 */
export async function DELETE(request: NextRequest) {
  try {
    const { id } = await request.json();

    // Validazione
    if (!id) {
      return NextResponse.json(
        { error: 'ID ricetta obbligatorio' },
        { status: 400 }
      );
    }

    // Elimina la ricetta (cascade delete su passaggi e ingredienti)
    const result = db.prepare('DELETE FROM ricette WHERE id = ?').run(id);

    // Se nessuna riga è stata eliminata, la ricetta non esiste
    if (result.changes === 0) {
      return NextResponse.json(
        { error: 'Ricetta non trovata' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Ricetta eliminata con successo'
    });

  } catch (error) {
    console.error('Errore DELETE ricetta:', error);
    return NextResponse.json(
      { error: 'Errore nell\'eliminazione ricetta' },
      { status: 500 }
    );
  }
}
