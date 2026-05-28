import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';

/**
 * GET - Ottiene tutte le ricette salvate di un utente
 * Query params: userId (required)
 */
export async function GET(request: NextRequest) {
  try {

    // Estrae userId dai query params e valida la sua presenza (esempio: /api/ricette-salvate?userId=123)
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json(
        { error: 'userId è obbligatorio' },
        { status: 400 }
      );
    }

    const saved = db.prepare(`
      SELECT 
        r.id,
        r.titolo,
        r.descrizione,
        r.immagine,
        r.difficolta,
        r.porzioni,
        r.tempo_preparazione,
        r.tempo_cottura,
        r.tempo_riposo,
        r.autore,
        c.nome AS categoria,
        rs.data_salvataggio,
        (SELECT COUNT(*) FROM ingredienti WHERE id_ricetta = r.id) AS numero_ingredienti,
        (SELECT COUNT(*) FROM commenti WHERE id_ricetta = r.id AND deleted_at IS NULL) AS commenti,
        (SELECT AVG(voto) FROM valutazioni WHERE id_ricetta = r.id) AS rating
      FROM ricette_salvate rs
      JOIN ricette r ON rs.id_ricetta = r.id
      LEFT JOIN categorie c ON r.id_categoria = c.id
      WHERE rs.id_utente = ?
      ORDER BY rs.data_salvataggio DESC
    `).all(userId);

    
    return NextResponse.json(saved);

  } catch (error) {
    console.error('Errore nel recupero ricette salvate:', error);
    return NextResponse.json(
      { error: 'Errore nel recupero ricette salvate' },
      { status: 500 }
    );
  }
}

/**
 * POST - Salva una ricetta per un utente
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, recipeId } = body;

    if (!userId || !recipeId) {
      return NextResponse.json(
        { error: 'userId e recipeId sono obbligatori' },
        { status: 400 }
      );
    }

    // Verifica che la ricetta esista
    const recipe = db.prepare('SELECT id FROM ricette WHERE id = ?').get(recipeId);
    if (!recipe) {
      return NextResponse.json(
        { error: 'Ricetta non trovata' },
        { status: 404 }
      );
    }

    // Prova a inserire, ignora se esiste già (constraint UNIQUE)
    try {
      const result = db.prepare(
        'INSERT INTO ricette_salvate (id_utente, id_ricetta) VALUES (?, ?)'
      ).run(userId, recipeId);

      return NextResponse.json(
        { message: 'Ricetta salvata con successo', id: result.lastInsertRowid },
        { status: 201 }
      );
    } catch (error: any) {
      if (error.message?.includes('UNIQUE')) {
        return NextResponse.json(
          { error: 'Ricetta già salvata' },
          { status: 409 }
        );
      }
      throw error;
    }
  } catch (error) {
    console.error('Errore nel salvataggio ricetta:', error);
    return NextResponse.json(
      { error: 'Errore nel salvataggio ricetta' },
      { status: 500 }
    );
  }
}

/**
 * DELETE - Rimuove una ricetta dalle salvate
 * Query params: userId (required), recipeId (required)
 */
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    const recipeId = searchParams.get('recipeId');

    if (!userId || !recipeId) {
      return NextResponse.json(
        { error: 'userId e recipeId sono obbligatori' },
        { status: 400 }
      );
    }

    const result = db.prepare(
      'DELETE FROM ricette_salvate WHERE id_utente = ? AND id_ricetta = ?'
    ).run(userId, recipeId);

    if (result.changes === 0) {
      return NextResponse.json(
        { error: 'Ricetta salvata non trovata' },
        { status: 404 }
      );
    }

    return NextResponse.json({ message: 'Ricetta rimossa dalle salvate' });
  } catch (error) {
    console.error('Errore nella rimozione ricetta salvata:', error);
    return NextResponse.json(
      { error: 'Errore nella rimozione ricetta salvata' },
      { status: 500 }
    );
  }
}
