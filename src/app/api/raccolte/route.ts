import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';


//GET: Ottiene tutte le raccolte e sottoraccolte
//POST: Crea una nuova raccolta o sottoraccolta

/**
 * GET: Ottiene tutte le raccolte e sottoraccolte
 * Le raccolte sono collezioni personalizzate, completamente separate dalle categorie di ricette
 */
export async function GET(request: NextRequest) {
  try {
    // SQLite: ordinamento delle raccolte principali prima (NULL), poi sottoraccolte per raccolta padre
    const query = `
      SELECT id, nome, descrizione, id_raccolta_padre FROM raccolte 
      ORDER BY 
        CASE WHEN id_raccolta_padre IS NULL THEN 0 ELSE 1 END ASC, 
        id_raccolta_padre ASC, 
        nome ASC
    `;
    const raccolte = db.prepare(query).all();
    return NextResponse.json(raccolte);
  } catch (error: any) {
    console.error('Errore GET raccolte:', error);
    return NextResponse.json(
      { error: error.message || 'Errore nel caricamento raccolte' },
      { status: 500 }
    );
  }
}

/**
 * POST: Crea una nuova raccolta o sottoraccolta
 * Body: { nome, descrizione, id_raccolta_padre }
 * - Se id_raccolta_padre è null: crea una RACCOLTA PRINCIPALE
 * - Se id_raccolta_padre è presente: crea una SOTTORACCOLTA sotto quella raccolta
 * Struttura gerarchica a 3+ livelli supportata
 */
export async function POST(request: NextRequest) {
  try {
    const { nome, descrizione, id_raccolta_padre } = await request.json();

    // Validazione
    if (!nome) {
      return NextResponse.json(
        { error: 'Nome è obbligatorio' },
        { status: 400 }
      );
    }

    // Se ha un padre, verifica che il padre esista (può essere raccolta o sottoraccolta)
    if (id_raccolta_padre) {
      const padrePath = db.prepare('SELECT id FROM raccolte WHERE id = ?').get(id_raccolta_padre);
      if (!padrePath) {
        return NextResponse.json(
          { error: 'Raccolta padre non trovata' },
          { status: 404 }
        );
      }
    }

    // Inserisci la raccolta/sottoraccolta
    const result = db
      .prepare('INSERT INTO raccolte (nome, descrizione, id_raccolta_padre) VALUES (?, ?, ?)')
      .run(nome, descrizione, id_raccolta_padre || null);

    return NextResponse.json(
      {
        id: result.lastInsertRowid,
        nome,
        descrizione,
        id_raccolta_padre: id_raccolta_padre || null
      },
      { status: 201 }
    );
  } catch (error: any) {
    if (error.message.includes('UNIQUE constraint failed')) {
      return NextResponse.json(
        { error: 'Una raccolta con questo nome esiste già' },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { error: error.message || 'Errore nella creazione' },
      { status: 500 }
    );
  }
}

