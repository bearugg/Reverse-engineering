import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';

/**
 * GET: Ottiene le raccolte di una ricetta
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const recipeId = parseInt((await params).id);

    if (isNaN(recipeId)) {
      return NextResponse.json(
        { error: 'ID ricetta non valido' },
        { status: 400 }
      );
    }

    const raccolte = db.prepare(`
      SELECT r.id, r.nome, r.descrizione, r.id_raccolta_padre
      FROM raccolte r
      JOIN ricette_raccolte rr ON r.id = rr.id_raccolta
      WHERE rr.id_ricetta = ?
      ORDER BY r.id_raccolta_padre ASC, r.nome ASC
    `).all(recipeId);

    return NextResponse.json(raccolte);
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Errore nel caricamento raccolte' },
      { status: 500 }
    );
  }
}

