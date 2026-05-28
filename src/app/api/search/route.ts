/**
 * API Endpoint: Ricerca Ricette
 * 
 * Permette di cercare ricette per:
 * - Titolo ricetta
 * - Ingredienti
 * - Categorie
 * - Raccolte
 * 
 * Query params:
 * - q: termine di ricerca
 * 
 * Ritorna: array di ricette corrispondenti con tutti i dettagli
 */

import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';

/**
 * Genera varianti di ricerca per singolari/plurali
 * Es: "bruschetta" -> ["%bruschetta%", "%bruschette%", "%brusch%"]
 */
function generateSearchPatterns(term: string): string[] {
  const patterns = new Set<string>();
  // Normalizza il termine in minuscolo per evitare problemi di case sensitivity 
  const lower = term.toLowerCase();
  
  // Pattern originale
  patterns.add(`%${lower}%`);
  
  // Pattern senza ultima vocale (bruschetta -> bruschett)
  if (lower.match(/[aeiou]$/)) {
    // Rimuove l'ultima vocale per cercare sia singolare che plurale
    patterns.add(`%${lower.slice(0, -1)}%`);
  }
  
  // Pattern con vowel swap finale
  //Lo swap crea forme più specifiche (%pasta%, %paste%) riducendo falsi positivi e migliorando la rilevanza.
  //ad esempio "past" è troppo generico e può restituire risultati non pertinenti (pastificio), mentre "pasta" o "paste" sono più mirati.
  if (lower.endsWith('a')) {
    patterns.add(`%${lower.slice(0, -1)}e%`);
  }
  if (lower.endsWith('e')) {
    patterns.add(`%${lower.slice(0, -1)}a%`);
  }
  if (lower.endsWith('i')) {
    patterns.add(`%${lower.slice(0, -1)}a%`);
    patterns.add(`%${lower.slice(0, -1)}e%`);
  }
  if (lower.endsWith('o')) {
    patterns.add(`%${lower.slice(0, -1)}a%`);
    patterns.add(`%${lower.slice(0, -1)}e%`);
  }
  
  // Prefix pattern per maggiore flessibilità (bruschetta -> brusch), prende il 60% della stringa 
  if (lower.length > 4) {
    patterns.add(`%${lower.substring(0, Math.ceil(lower.length * 0.6))}%`);
  }
  
  return Array.from(patterns);
}


export async function GET(request: NextRequest) {
  try {
    // Estrai il termine di ricerca dai query params
    const searchParams = request.nextUrl.searchParams;
    const query = searchParams.get('q')?.trim();

    if (!query) {
      return NextResponse.json({ 
        results: [],
        count: 0,
        message: 'Query di ricerca mancante'
      });
    }

    // Genera varianti di ricerca
    const searchPatterns = generateSearchPatterns(query);
    
    // Crea la condizione WHERE con tutte le varianti
    let whereConditions = '';
    const allParams: string[] = [];

    searchPatterns.forEach((pattern, patternIndex) => {
      if (patternIndex > 0) whereConditions += ' OR ';
      
      // Creazione where condition per ogni campo (titolo, descrizione, nome ingrediente, nome categoria, nome raccolta)
      // La clausola COLLATE NOCASE permette di fare ricerche case-insensitive, migliorando l'esperienza utente.
      whereConditions += `(
        r.titolo LIKE ? COLLATE NOCASE 
        OR r.descrizione LIKE ? COLLATE NOCASE 
        OR i.nome LIKE ? COLLATE NOCASE 
        OR c.nome LIKE ? COLLATE NOCASE 
        OR ra.nome LIKE ? COLLATE NOCASE
      )`;
      
      // Aggiungi il pattern 5 volte (una per ogni campo, n x 5)
      for (let i = 0; i < 5; i++) {
        allParams.push(pattern);
      }
    });

    // Query SQL che cerca in più tabelle
    const searchQuery = `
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
      LEFT JOIN ingredienti i ON r.id = i.id_ricetta
      LEFT JOIN ricette_raccolte rr ON r.id = rr.id_ricetta
      LEFT JOIN raccolte ra ON rr.id_raccolta = ra.id
      WHERE ${whereConditions}
      ORDER BY r.created_at DESC
    `;

    // Esegui la query con i parametri
    const results = db.prepare(searchQuery).all(...allParams) as Array<{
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

    // Ottimizzazione: Carica ingredienti e raccolte per tutte le ricette in 2 query invece di N query
    const recipeIds = results
      .map((r) => Number(r.id))
      .filter((id) => Number.isFinite(id));
    
    // Map per raggruppare ingredienti per ricetta
    const ingredientiMap = new Map<number, string[]>();
    
    // Map per raggruppare raccolte per ricetta
    const raccolteMap = new Map<number, Array<{ id: number; nome: string }>>();
    
    if (recipeIds.length > 0) {
      // Query 1: Carica tutti gli ingredienti per tutte le ricette in una volta
      const placeholders = recipeIds.map(() => '?').join(',');
      const allIngredienti = db.prepare(`
        SELECT DISTINCT id_ricetta, nome 
        FROM ingredienti 
        WHERE id_ricetta IN (${placeholders}) 
          AND nome IS NOT NULL 
          AND nome != ''
        ORDER BY id_ricetta, nome ASC
      `).all(...recipeIds) as Array<{ id_ricetta: number; nome: string }>;
      
      // Raggruppa ingredienti per ricetta
      allIngredienti.forEach(ing => {
        if (!ingredientiMap.has(ing.id_ricetta)) {
          ingredientiMap.set(ing.id_ricetta, []);
        }
        ingredientiMap.get(ing.id_ricetta)!.push(ing.nome);
      });
      
      // Query 2: Carica tutte le raccolte per tutte le ricette in una volta
      const allRaccolte = db.prepare(`
        SELECT DISTINCT rr.id_ricetta, r.id, r.nome 
        FROM raccolte r
        JOIN ricette_raccolte rr ON r.id = rr.id_raccolta
        WHERE rr.id_ricetta IN (${placeholders})
        ORDER BY rr.id_ricetta, r.nome ASC
      `).all(...recipeIds) as Array<{ id_ricetta: number; id: number; nome: string }>;
      
      // Raggruppa raccolte per ricetta
      allRaccolte.forEach(rac => {
        if (!raccolteMap.has(rac.id_ricetta)) {
          raccolteMap.set(rac.id_ricetta, []);
        }
        raccolteMap.get(rac.id_ricetta)!.push({ id: rac.id, nome: rac.nome });
      });
    }

    // Formatta i risultati usando le map pre-caricate
    const formattedResults = results
      .map((recipe) => {
        const recipeId = Number(recipe.id);
        if (!Number.isFinite(recipeId)) return null;

        const ingredienti = ingredientiMap.get(recipeId) || [];
        const raccolte = raccolteMap.get(recipeId) || [];
      
      const tempoTotale = (recipe.tempo_preparazione || 0) + (recipe.tempo_cottura || 0);
      
        return {
          id: recipeId,
        title: recipe.titolo,
        image: recipe.immagine || 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1200&q=80',
        category: recipe.categoria || 'Ricetta',
        author: recipe.autore || 'Benedetta Rossi',
        time: tempoTotale > 0 ? `${tempoTotale} min` : undefined,
        difficulty: recipe.difficolta,
        ingredients: recipe.numero_ingredienti || 0,
        rating: recipe.rating ? Math.round(recipe.rating * 100) / 100 : undefined,
        comments: recipe.commenti ?? 0,
        // Aggiungi campi per il filtro 
        id_categoria: recipe.id_categoria,
        ingredienti: ingredienti,
        raccolte: raccolte,
        autore: recipe.autore
        };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null);

    return NextResponse.json({
      results: formattedResults,
      count: formattedResults.length,
      query: query
    });

  } catch (error) {
    console.error('[SEARCH ERROR]', error);
    return NextResponse.json(
      { error: 'Errore interno durante la ricerca', details: String(error) },
      { status: 500 }
    );
  }
}
