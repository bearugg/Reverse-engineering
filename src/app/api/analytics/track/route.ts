// Endpoint API per tracciare eventi analytics (visualizzazioni e acquisti)
// Eventi supportati: recipe_view, category_view, collection_view, tool_purchase
import { NextResponse } from 'next/server';
import db from '@/lib/db';

// Tipi di eventi analytics consentiti
const ALLOWED_TYPES = ['recipe_view', 'category_view', 'collection_view', 'tool_purchase'] as const;

// Tipo che rappresenta i tipi di eventi consentiti
type AllowedType = typeof ALLOWED_TYPES[number];

export async function POST(req: Request) {
  try {
    // Legge il body della richiesta e valida il tipo evento
    const body = await req.json();
    const type = body?.type as AllowedType | undefined;
    const rawId = body?.id;
    const rawUserId = body?.userId;

    if (!type || !ALLOWED_TYPES.includes(type)) {
      return NextResponse.json({ error: 'Tipo evento non valido' }, { status: 400 });
    }

    // Converte e valida l'ID dell'entita (ricetta/categoria/raccolta/strumento)
    const id = Number(rawId);
    if (!Number.isFinite(id) || id <= 0) {
      return NextResponse.json({ error: 'ID non valido' }, { status: 400 });
    }

    // Valida l'utente se presente; se non valido o inesistente, lo rende null
    const userId = rawUserId ? Number(rawUserId) : null;

    // Considera valido solo un userId numerico positivo; altrimenti lo tratta come null (non autenticato)
    let safeUserId = Number.isFinite(userId) && userId && userId > 0 ? userId : null;
    if (safeUserId) {
      
      const userExists = db.prepare('SELECT 1 FROM users WHERE id = ?').get(safeUserId);
      // Se l'utente non esiste, lo consideriamo come non autenticato (null)
      if (!userExists) {
        safeUserId = null;
      }
    }

    switch (type) {
      case 'recipe_view': {
        // Registra una visualizzazione di ricetta
        const recipeExists = db.prepare('SELECT 1 FROM ricette WHERE id = ?').get(id);
        if (!recipeExists) {
          // Se la ricetta non esiste, non registriamo l'evento ma rispondiamo comunque con successo
          return NextResponse.json({ ok: true });
        }
        db.prepare(`
          INSERT INTO ricette_visualizzazioni (id_ricetta, id_utente)
          VALUES (?, ?)
        `).run(id, safeUserId);
        break;
      }
      case 'category_view': {
        // Registra una visualizzazione di categoria
        const categoryExists = db.prepare('SELECT 1 FROM categorie WHERE id = ?').get(id);
        if (!categoryExists) {
          return NextResponse.json({ ok: true });
        }
        db.prepare(`
          INSERT INTO categorie_visualizzazioni (id_categoria, id_utente)
          VALUES (?, ?)
        `).run(id, safeUserId);
        break;
      }
      case 'collection_view': {
        // Registra una visualizzazione di raccolta
        const collectionExists = db.prepare('SELECT 1 FROM raccolte WHERE id = ?').get(id);
        if (!collectionExists) {
          return NextResponse.json({ ok: true });
        }
        db.prepare(`
          INSERT INTO raccolte_visualizzazioni (id_raccolta, id_utente)
          VALUES (?, ?)
        `).run(id, safeUserId);
        break;
      }
      case 'tool_purchase': {
        // Registra un acquisto di strumento
        const toolExists = db.prepare('SELECT 1 FROM strumenti WHERE id = ?').get(id);
        if (!toolExists) {
          return NextResponse.json({ ok: true });
        }
        db.prepare(`
          INSERT INTO strumenti_acquisti (id_strumento, id_utente)
          VALUES (?, ?)
        `).run(id, safeUserId);
        break;
      }
      default:
        return NextResponse.json({ error: 'Tipo evento non gestito' }, { status: 400 });
    }

    // Risposta positiva per il client
    return NextResponse.json({ ok: true });
  } catch (error) {
    // Gestione errori di parsing o DB
    console.error('Errore tracking analytics:', error);
    return NextResponse.json({ error: 'Errore nel tracking' }, { status: 500 });
  }
}
