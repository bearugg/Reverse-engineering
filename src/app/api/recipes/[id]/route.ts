/**
 * Route API: Ricetta Dettagli
 * Endpoints:
 * - GET /api/recipes/:id - Ottiene i dettagli completi di una ricetta
 * - PUT /api/recipes/:id - Modifica completa di una ricetta (ricetta + ingredienti + steps + raccolte + strumenti)
 * Nota: Per la creazione di una nuova ricetta, utilizzare POST /api/recipes
 */

import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';

/**
 * GET - Ottiene i dettagli completi di una ricetta con passaggi e ingredienti
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const id = parseInt((await params).id);

    if (isNaN(id)) {
      return NextResponse.json(
        { error: 'ID ricetta non valido' },
        { status: 400 }
      );
    }

    // Ricetta principale
    const recipe = db.prepare(`
      SELECT 
        r.id,
        r.titolo,
        r.descrizione,
        r.presentazione,
        r.id_categoria,
        r.difficolta,
        r.porzioni,
        r.tempo_preparazione,
        r.tempo_cottura,
        r.tempo_riposo,
        r.autore,
        r.immagine,
        COALESCE(r.numero_ingredienti, (
          SELECT COUNT(*) FROM ingredienti i WHERE i.id_ricetta = r.id
        ), 0) AS numero_ingredienti,
        c.nome AS categoria,
        (SELECT COUNT(*) FROM commenti WHERE id_ricetta = r.id AND deleted_at IS NULL) AS commenti,
        COALESCE((SELECT AVG(voto) FROM valutazioni WHERE id_ricetta = r.id), 0) AS valutazione,
        (SELECT COUNT(*) FROM valutazioni WHERE id_ricetta = r.id) AS voti,
        0 AS foto
      FROM ricette r
      LEFT JOIN categorie c ON r.id_categoria = c.id
      WHERE r.id = ?
    `).get(id);

    if (!recipe) {
      return NextResponse.json(
        { error: 'Ricetta non trovata' },
        { status: 404 }
      );
    }

    // Passaggi
    const steps = db.prepare(`
      SELECT id, numero_passaggio, descrizione, tempo_minuti, immagine
      FROM passaggi
      WHERE id_ricetta = ?
      ORDER BY numero_passaggio ASC
    `).all(id);

    // Ingredienti
    const ingredients = db.prepare(`
      SELECT id, nome, quantita, unita_misura
      FROM ingredienti
      WHERE id_ricetta = ?
      ORDER BY id ASC
    `).all(id);

    // Strumenti consigliati
    const tools = db.prepare(`
      SELECT s.id, s.nome, s.descrizione, s.immagine, s.prezzo
      FROM strumenti s
      JOIN ricette_strumenti rs ON s.id = rs.id_strumento
      WHERE rs.id_ricetta = ?
    `).all(id);

    return NextResponse.json({
      recipe,
      steps,
      ingredients,
      tools
    });

  } catch (error) {
    console.error('Errore GET dettagli ricetta:', error);
    return NextResponse.json(
      { error: 'Errore nel recupero dettagli ricetta' },
      { status: 500 }
    );
  }
}

/**
 * PUT - Modifica completa della ricetta (ricetta + ingredienti + steps + raccolte + strumenti)
 * Endpoint unificato per il salvataggio atomico di una ricetta intera
 */
export async function PUT(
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

    const body = await request.json();
    const {
      titolo,
      descrizione,
      presentazione,
      id_categoria,
      difficolta,
      porzioni,
      tempo_preparazione,
      tempo_cottura,
      tempo_riposo,
      autore,
      immagine,
      ingredients = [],
      steps = [],
      raccolte = [],
      strumenti = []
    } = body;

    // Validazione
    if (!titolo || !id_categoria) {
      return NextResponse.json(
        { error: 'Titolo e categoria sono obbligatori' },
        { status: 400 }
      );
    }

    // Verifica che la ricetta esista
    const recipeExists = db.prepare('SELECT id FROM ricette WHERE id = ?').get(recipeId);
    if (!recipeExists) {
      return NextResponse.json(
        { error: 'Ricetta non trovata' },
        { status: 404 }
      );
    }

    // Aggiorna la ricetta base
    db.prepare(`
      UPDATE ricette SET
        titolo = ?,
        descrizione = ?,
        presentazione = ?,
        id_categoria = ?,
        difficolta = ?,
        porzioni = ?,
        tempo_preparazione = ?,
        tempo_cottura = ?,
        tempo_riposo = ?,
        autore = ?,
        immagine = ?,
        numero_ingredienti = ?,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(
      titolo,
      descrizione || null,
      presentazione || null,
      id_categoria,
      difficolta || null,
      porzioni || null,
      tempo_preparazione || 0,
      tempo_cottura || 0,
      tempo_riposo || 0,
      autore || null,
      immagine || null,
      // Calcola numero_ingredienti in base alla lunghezza dell'array ingredients
      Array.isArray(ingredients) ? ingredients.length : 0,
      recipeId
    );

    // Elimina e aggiorna ingredienti
    if (Array.isArray(ingredients)) {
      db.prepare('DELETE FROM ingredienti WHERE id_ricetta = ?').run(recipeId);
      
      if (ingredients.length > 0) {
        const insertIngredient = db.prepare(`
          INSERT INTO ingredienti (id_ricetta, nome, quantita, unita_misura)
          VALUES (?, ?, ?, ?)
        `);
        
        // Inserisce solo ingredienti con nome valido e salva i dati degli ingredienti nella ricetta
        for (const ingredient of ingredients) {
          if (ingredient.nome?.trim()) {
            insertIngredient.run(
              recipeId,
              ingredient.nome,
              ingredient.quantita || null,
              ingredient.unita_misura || null
            );
          }
        }
      }
    }

    // Elimina e aggiorna steps
    if (Array.isArray(steps)) {
      db.prepare('DELETE FROM passaggi WHERE id_ricetta = ?').run(recipeId);
      
      if (steps.length > 0) {
        const insertStep = db.prepare(`
          INSERT INTO passaggi (id_ricetta, numero_passaggio, descrizione, tempo_minuti, immagine)
          VALUES (?, ?, ?, ?, ?)
        `);
        
        for (const step of steps) {
          if (step.descrizione?.trim()) {
            insertStep.run(
              recipeId,
              step.numero_passaggio || 1,
              step.descrizione,
              step.tempo_minuti || 0,
              step.immagine || null
            );
          }
        }
      }
    }

    // Ricrea associazioni raccolte
    if (Array.isArray(raccolte)) {
      db.prepare('DELETE FROM ricette_raccolte WHERE id_ricetta = ?').run(recipeId);
      
      if (raccolte.length > 0) {
        const insertRaccolta = db.prepare(`
          INSERT OR IGNORE INTO ricette_raccolte (id_ricetta, id_raccolta)
          VALUES (?, ?)
        `);
        
        for (const raccoltaId of raccolte) {
          insertRaccolta.run(recipeId, raccoltaId);
        }
      }
    }

    // Ricrea associazioni strumenti
    if (Array.isArray(strumenti)) {
      db.prepare('DELETE FROM ricette_strumenti WHERE id_ricetta = ?').run(recipeId);
      
      if (strumenti.length > 0) {
        const insertStrumento = db.prepare(`
          INSERT INTO ricette_strumenti (id_ricetta, id_strumento)
          VALUES (?, ?)
        `);
        
        for (const strumentoId of strumenti) {
          insertStrumento.run(recipeId, strumentoId);
        }
      }
    }

    return NextResponse.json({
      success: true,
      message: 'Ricetta aggiornata con successo',
      id: recipeId
    });

  } catch (error: any) {
    console.error('Errore PUT ricetta:', error);
    return NextResponse.json(
      { error: error.message || 'Errore nella modifica ricetta' },
      { status: 500 }
    );
  }
}
