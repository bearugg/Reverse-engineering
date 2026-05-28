import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';

//Funzioni di questa API:
// GET /api/categories/[id] - Ottiene i dettagli di una categoria per ID
// PUT /api/categories/[id] - Modifica una categoria (admin)
// DELETE /api/categories/[id] - Elimina una categoria

/**
 * GET: Ottieni una categoria per ID (non è visiva ma serve per il backend)
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const id = parseInt((await params).id);

    if (isNaN(id)) {
      return NextResponse.json(
        { error: 'ID non valido' },
        { status: 400 }
      );
    }

    const categoria = db.prepare(`
      SELECT id, nome, descrizione
      FROM categorie
      WHERE id = ?
    `).get(id);

    if (!categoria) {
      return NextResponse.json(
        { error: 'Categoria non trovata' },
        { status: 404 }
      );
    }

    return NextResponse.json(categoria);
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Errore nel caricamento' },
      { status: 500 }
    );
  }
}

/**
 * PUT: Modifica una categoria (admin)
 */
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const id = parseInt((await params).id);
    const { nome, descrizione } = await request.json();

    if (isNaN(id)) {
      return NextResponse.json(
        { error: 'ID non valido' },
        { status: 400 }
      );
    }

    if (!nome || !nome.trim()) {
      return NextResponse.json(
        { error: 'Il nome è obbligatorio' },
        { status: 400 }
      );
    }

    // Aggiorna la categoria
    const stmt = db.prepare(`
      UPDATE categorie 
      SET nome = ?, descrizione = ?
      WHERE id = ?
    `);
    const result = stmt.run(nome.trim(), descrizione || null, id);

    // Se nessuna riga è stata aggiornata, la categoria non esiste
    if (result.changes === 0) {
      return NextResponse.json(
        { error: 'Categoria non trovata' },
        { status: 404 }
      );
    }

    // Restituisce i dati aggiornati della categoria
    return NextResponse.json({ 
      id, 
      nome, 
      descrizione,
      message: 'Categoria aggiornata con successo'
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Errore nel salvataggio' },
      { status: 500 }
    );
  }
}

/**
 * DELETE: Elimina una categoria
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const id = parseInt((await params).id);

    if (isNaN(id)) {
      return NextResponse.json(
        { error: 'ID non valido' },
        { status: 400 }
      );
    }

    // Elimina la categoria
    const stmt = db.prepare('DELETE FROM categorie WHERE id = ?');
    const result = stmt.run(id);

    if (result.changes === 0) {
      return NextResponse.json(
        { error: 'Categoria non trovata' },
        { status: 404 }
      );
    }

    return NextResponse.json({ 
      id,
      message: 'Categoria eliminata con successo'
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Errore nell\'eliminazione' },
      { status: 500 }
    );
  }
}
