import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';

//GET: Ottiene tutte le raccolte specifica
//put: Aggiorna una raccolta
//delete: Elimina una raccolta (CASCADE: elimina anche le sottoraccolte)

// GET - Ottieni una raccolta specifica
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const id = parseInt((await params).id);
    
    if (isNaN(id)) {
      return NextResponse.json({ error: 'ID non valido' }, { status: 400 });
    }

    const raccolta = db.prepare('SELECT id, nome, descrizione, id_raccolta_padre FROM raccolte WHERE id = ?').get(id);

    if (!raccolta) {
      return NextResponse.json({ error: 'Raccolta non trovata' }, { status: 404 });
    }

    return NextResponse.json(raccolta);
  } catch (error) {
    console.error('Errore GET raccolta:', error);
    return NextResponse.json({ error: 'Errore del server' }, { status: 500 });
  }
}

// PUT - Aggiorna una raccolta
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const id = parseInt((await params).id);
    
    if (isNaN(id)) {
      return NextResponse.json({ error: 'ID non valido' }, { status: 400 });
    }

    const body = await request.json();
    const { nome, descrizione, id_raccolta_padre } = body;

    if (!nome || nome.trim() === '') {
      return NextResponse.json({ error: 'Il nome è obbligatorio' }, { status: 400 });
    }

    // Verifica che la raccolta esista
    const exists = db.prepare('SELECT id FROM raccolte WHERE id = ?').get(id);
    if (!exists) {
      return NextResponse.json({ error: 'Raccolta non trovata' }, { status: 404 });
    }

    // Verifica che non ci sia già una raccolta con lo stesso nome (esclusa quella corrente)
    const duplicate = db.prepare(
      'SELECT id FROM raccolte WHERE nome = ? AND id != ?'
    ).get(nome.trim(), id);

    if (duplicate) {
      return NextResponse.json({ error: 'Una raccolta con questo nome esiste già' }, { status: 400 });
    }

    // Se c'è un padre, verifica che esista e che non sia la raccolta stessa (prevenzione cicli)
    if (id_raccolta_padre !== null && id_raccolta_padre !== undefined) {
      if (id_raccolta_padre === id) {
        return NextResponse.json({ error: 'Una raccolta non può essere padre di se stessa' }, { status: 400 });
      }

      const padre = db.prepare('SELECT id FROM raccolte WHERE id = ?').get(id_raccolta_padre);
      if (!padre) {
        return NextResponse.json({ error: 'Raccolta padre non trovata' }, { status: 404 });
      }
    }

    // Aggiorna la raccolta
    db.prepare(
      'UPDATE raccolte SET nome = ?, descrizione = ?, id_raccolta_padre = ? WHERE id = ?'
    ).run(nome.trim(), descrizione || '', id_raccolta_padre, id);

    const updated = db.prepare('SELECT id, nome, descrizione, id_raccolta_padre FROM raccolte WHERE id = ?').get(id);

    return NextResponse.json(updated);
  } catch (error) {
    console.error('Errore PUT raccolta:', error);
    return NextResponse.json({ error: 'Errore del server' }, { status: 500 });
  }
}

// DELETE - Elimina una raccolta (CASCADE: elimina anche le sottoraccolte)
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const id = parseInt((await params).id);
    
    if (isNaN(id)) {
      return NextResponse.json({ error: 'ID non valido' }, { status: 400 });
    }

    // Verifica che la raccolta esista
    const raccolta = db.prepare('SELECT id, nome FROM raccolte WHERE id = ?').get(id);
    if (!raccolta) {
      return NextResponse.json({ error: 'Raccolta non trovata' }, { status: 404 });
    }

    // Elimina la raccolta (le sottoraccolte vengono eliminate automaticamente con CASCADE)
    db.prepare('DELETE FROM raccolte WHERE id = ?').run(id);

    return NextResponse.json({ message: 'Raccolta eliminata con successo' });
  } catch (error) {
    console.error('Errore DELETE raccolta:', error);
    return NextResponse.json({ error: 'Errore del server' }, { status: 500 });
  }
}
