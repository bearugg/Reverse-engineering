/**
 * Route API: Categorie
 * Endpoints:
 * - GET /api/categories - Ottiene tutte le categorie
 * - POST /api/categories - Crea una nuova categoria
 */

import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';

/**
 * GET - Ottiene tutte le categorie
 */
export async function GET() {
  try {
    const categories = db.prepare(`
      SELECT id, nome, descrizione
      FROM categorie
      ORDER BY nome ASC
    `).all();

    return NextResponse.json(categories);

  } catch (error) {
    console.error('Errore GET categorie:', error);
    return NextResponse.json(
      { error: 'Errore nel recupero categorie' },
      { status: 500 }
    );
  }
}

/**
 * POST - Crea una nuova categoria
 */
export async function POST(request: NextRequest) {
  try {
    const { nome, descrizione } = await request.json();

    if (!nome) {
      return NextResponse.json(
        { error: 'Nome categoria obbligatorio' },
        { status: 400 }
      );
    }

    const result = db.prepare(`
      INSERT INTO categorie (nome, descrizione)
      VALUES (?, ?)
    `).run(nome, descrizione || null);

    return NextResponse.json({
      success: true,
      id: result.lastInsertRowid
    }, { status: 201 });

  } catch (error: any) {
    if (error.message?.includes('UNIQUE')) {
      return NextResponse.json(
        { error: 'Categoria già esistente' },
        { status: 409 }
      );
    }
    
    console.error('Errore POST categoria:', error);
    return NextResponse.json(
      { error: 'Errore nella creazione categoria' },
      { status: 500 }
    );
  }
}
