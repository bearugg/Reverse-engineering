import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';

/**
 * GET: Recupera tutti gli ingredienti unici dal database
 * Utilizzato nel component FiltersSidebar per mostrare i filtri disponibili
 */
export async function GET() {
  try {
    const ingredienti = db.prepare(`
      SELECT DISTINCT nome
      FROM ingredienti
      WHERE nome IS NOT NULL AND nome != ''
      ORDER BY nome ASC
    `).all() as Array<{ nome: string }>;

    return NextResponse.json(
      ingredienti.map((ing, index) => ({
        id: index + 1,
        nome: ing.nome
      }))
    );
  } catch (error: any) {
    console.error('Errore caricamento ingredienti:', error);
    return NextResponse.json(
      { error: error.message || 'Errore nel caricamento ingredienti' },
      { status: 500 }
    );
  }
}
