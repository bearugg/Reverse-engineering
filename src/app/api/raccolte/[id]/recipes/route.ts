/**
 * API Endpoint: Ricette per Raccolta
 * Restituisce tutte le ricette che appartengono a una specifica raccolta
 */

import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';

// GET: Ottiene tutte le ricette di una raccolta specifica, con dettagli e filtri
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  
  try {
    const raccoltaId = parseInt((await params).id);

    if (isNaN(raccoltaId)) {
      return NextResponse.json(
        { error: 'ID raccolta non valido' },
        { status: 400 }
      );
    }

    // Query per ottenere tutte le ricette della raccolta
    const recipes = db.prepare(`
      SELECT DISTINCT
        r.id,
        r.titolo,
        r.descrizione,
        r.immagine,
        r.tempo_preparazione,
        r.tempo_cottura,
        r.difficolta,
        r.porzioni,
        r.autore,
        r.numero_ingredienti,
        r.id_categoria,
        c.nome as categoria,
        (SELECT COUNT(*) FROM commenti WHERE id_ricetta = r.id AND deleted_at IS NULL) AS commenti,
        (SELECT AVG(voto) FROM valutazioni WHERE id_ricetta = r.id) AS rating
      FROM ricette r
      LEFT JOIN categorie c ON r.id_categoria = c.id
      JOIN ricette_raccolte rr ON r.id = rr.id_ricetta
      WHERE rr.id_raccolta = ?
      ORDER BY r.created_at DESC
    `).all(raccoltaId) as Array<{
      id: number;
      titolo: string;
      descrizione: string | null;
      immagine: string | null;
      tempo_preparazione: number | null;
      tempo_cottura: number | null;
      difficolta: string | null;
      porzioni: number | null;
      autore: string | null;
      numero_ingredienti: number;
      id_categoria: number;
      categoria: string | null;
      commenti: number;
      rating: number | null;
    }>;

    // Formatta i risultati
    const formattedResults = recipes.map(recipe => {
      const tempoTotale = (recipe.tempo_preparazione || 0) + (recipe.tempo_cottura || 0);
      
      return {
        id: recipe.id,
        title: recipe.titolo,
        image: recipe.immagine || 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1200&q=80',
        category: recipe.categoria || 'Ricetta',
        author: recipe.autore || 'Benedetta Rossi',
        time: tempoTotale > 0 ? `${tempoTotale} min` : undefined,
        difficulty: recipe.difficolta,
        ingredients: recipe.numero_ingredienti || 0,
        rating: recipe.rating ? Math.round(recipe.rating * 100) / 100 : undefined,
        comments: recipe.commenti ?? 0
      };
    });

    return NextResponse.json(formattedResults);

  } catch (error) {
    console.error('[RACCOLTA RECIPES ERROR]', error);
    return NextResponse.json(
      { error: 'Errore nel caricamento ricette', details: String(error) },
      { status: 500 }
    );
  }
}
