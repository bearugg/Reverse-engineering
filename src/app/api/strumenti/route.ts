import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';

//Funzioni di questa API:
// GET /api/strumenti - Ottiene tutti gli strumenti
// POST /api/strumenti - Crea un nuovo strumento
// DELETE /api/strumenti?id= - Elimina uno strumento per ID
// PUT /api/strumenti - Aggiorna uno strumento per ID

// GET: Ottieni tutti gli strumenti
export async function GET() {
  try {
    const strumenti = db.prepare('SELECT * FROM strumenti ORDER BY nome ASC').all();
    return NextResponse.json(strumenti);
  } catch (error) {
    console.error('Errore nel recupero strumenti:', error);
    return NextResponse.json({ error: 'Errore nel recupero strumenti' }, { status: 500 });
  }
}

// POST: Crea un nuovo strumento
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { nome, descrizione, immagine, prezzo } = body;

    if (!nome || nome.trim() === '') {
      return NextResponse.json({ error: 'Il nome dello strumento è obbligatorio' }, { status: 400 });
    }
    // Inserisce il nuovo strumento nel database
    const result = db.prepare('INSERT INTO strumenti (nome, descrizione, immagine, prezzo) VALUES (?, ?, ?, ?)').run(nome.trim(), descrizione || null, immagine || null, prezzo || null);
    
    // Restituisce i dati del nuovo strumento creato
    return NextResponse.json({ id: result.lastInsertRowid, nome, descrizione, immagine, prezzo }, { status: 201 });
  } catch (error: any) {
    console.error('Errore nella creazione strumento:', error);
    if (error.message?.includes('UNIQUE')) {
      return NextResponse.json({ error: 'Uno strumento con questo nome esiste già' }, { status: 409 });
    }
    return NextResponse.json({ error: 'Errore nella creazione strumento' }, { status: 500 });
  }
}

// DELETE: Elimina uno strumento
export async function DELETE(request: NextRequest) {
  try {

    // Legge l'URL della richiesta per recuperare l'ID passato in query (es. /api/strumenti?id=123):
    // nel metodo DELETE non arriva un body, quindi l'ID va preso dalla query string.
    
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'ID strumento mancante' }, { status: 400 });
    }

    const result = db.prepare('DELETE FROM strumenti WHERE id = ?').run(id);

    if (result.changes === 0) {
      return NextResponse.json({ error: 'Strumento non trovato' }, { status: 404 });
    }

    return NextResponse.json({ message: 'Strumento eliminato con successo' });
  } catch (error) {
    console.error('Errore nell\'eliminazione strumento:', error);
    return NextResponse.json({ error: 'Errore nell\'eliminazione strumento' }, { status: 500 });
  }
}

// PUT: Aggiorna uno strumento
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, nome, descrizione, immagine, prezzo } = body;

    if (!id) {
      return NextResponse.json({ error: 'ID strumento mancante' }, { status: 400 });
    }

    if (!nome || nome.trim() === '') {
      return NextResponse.json({ error: 'Il nome dello strumento è obbligatorio' }, { status: 400 });
    }

    const result = db.prepare('UPDATE strumenti SET nome = ?, descrizione = ?, immagine = ?, prezzo = ? WHERE id = ?').run(nome.trim(), descrizione || null, immagine || null, prezzo || null, id);

    if (result.changes === 0) {
      return NextResponse.json({ error: 'Strumento non trovato' }, { status: 404 });
    }

    return NextResponse.json({ id, nome, descrizione, immagine, prezzo });
  } catch (error: any) {
    console.error('Errore nell\'aggiornamento strumento:', error);
    if (error.message?.includes('UNIQUE')) {
      return NextResponse.json({ error: 'Uno strumento con questo nome esiste già' }, { status: 409 });
    }
    return NextResponse.json({ error: 'Errore nell\'aggiornamento strumento' }, { status: 500 });
  }
}
