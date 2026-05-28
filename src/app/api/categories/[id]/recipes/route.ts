/**
 * API Endpoint: Ricette per Categoria
 * GET /api/categories/[id]/recipes
 * Restituisce tutte le ricette di una specifica categoria
 */

import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Converte l'id della categoria in numero
    const categoriaId = parseInt((await params).id);

    if (isNaN(categoriaId)) {
      return NextResponse.json(
        { error: 'ID categoria non valido' },
        { status: 400 }
      );
    }

    // Carica tutte le ricette della categoria
    const ricette = db.prepare(`
      SELECT 
        r.id,
        r.titolo,
        r.descrizione,
        r.tempo_preparazione,
        r.difficolta,
        r.porzioni,
        r.immagine,
        r.id_categoria,
        r.autore,
        r.created_at,
        r.numero_ingredienti,
        c.nome as nome_categoria,
        (SELECT COUNT(*) FROM commenti WHERE id_ricetta = r.id AND deleted_at IS NULL) AS commenti,
        (SELECT AVG(voto) FROM valutazioni WHERE id_ricetta = r.id) AS rating
      FROM ricette r
      LEFT JOIN categorie c ON r.id_categoria = c.id
      WHERE r.id_categoria = ?
      ORDER BY r.created_at DESC
    `).all(categoriaId) as any[];

    if (ricette.length === 0) {
      return NextResponse.json([]);
    }

    // Formatta le ricette (senza ingredienti e raccolte per ora)
    const ricetteFormatted = ricette.map(ricetta => ({
      id: ricetta.id,
      title: ricetta.titolo,
      descrizione: ricetta.descrizione,
      time: ricetta.tempo_preparazione ? `${ricetta.tempo_preparazione} min` : undefined,
      difficulty: ricetta.difficolta,
      ingredients: ricetta.numero_ingredienti,
      image: ricetta.immagine || 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1200&q=80',
      category: ricetta.nome_categoria,
      author: ricetta.autore,
      id_categoria: ricetta.id_categoria,
      comments: ricetta.commenti ?? 0,
      rating: ricetta.rating ? Math.round(ricetta.rating * 100) / 100 : undefined,
      ingredienti: [],
      raccolte: [],
      autore: ricetta.autore
    }));

    return NextResponse.json(ricetteFormatted);

  // Gestione errori
  } catch (error) {
    console.error('=== ERRORE API CATEGORIES RECIPES ===');
    console.error('Errore completo:', error);
    if (error instanceof Error) {
      console.error('Messaggio:', error.message);
      console.error('Stack:', error.stack);
    }
    return NextResponse.json(
      { error: 'Errore nel caricamento delle ricette' },
      { status: 500 }
    );
  }
}
