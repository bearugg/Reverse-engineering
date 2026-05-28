/**
 * API Endpoint: Conteggio Ricette per Autore
 * 
 * Restituisce il numero di ricette per ciascun autore
 */

import { NextResponse } from 'next/server';
import db from '@/lib/db';

export async function GET() {
  try {
    // Query per ottenere il conteggio di ricette per autore
    const authorCounts = db.prepare(`
      SELECT 
        autore,
        COUNT(*) as count
      FROM ricette
      WHERE autore IS NOT NULL
      GROUP BY autore
      ORDER BY autore ASC
    `).all() as Array<{ autore: string; count: number }>;

    return NextResponse.json(authorCounts);

  } catch (error) {
    console.error('[AUTHORS COUNT ERROR]', error);
    return NextResponse.json(
      { error: 'Errore nel caricamento conteggio autori', details: String(error) },
      { status: 500 }
    );
  }
}
