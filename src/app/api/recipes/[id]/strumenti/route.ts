import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';

// GET: Ottieni strumenti di una ricetta
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const strumenti = db
      .prepare(
        `SELECT s.* FROM strumenti s
         INNER JOIN ricette_strumenti rs ON s.id = rs.id_strumento
         WHERE rs.id_ricetta = ?
         ORDER BY s.nome ASC`
      )
      .all((await params).id);

    return NextResponse.json(strumenti);
  } catch (error) {
    console.error('Errore nel recupero strumenti ricetta:', error);
    return NextResponse.json({ error: 'Errore nel recupero strumenti' }, { status: 500 });
  }
}

