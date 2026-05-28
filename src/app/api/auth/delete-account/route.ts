// Endpoint API per eliminazione account (delete logica)
import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";
import bcrypt from "bcryptjs";

interface DeleteAccountBody {
  userId: number;
  password: string;
}

interface DbUser {
  id: number;
  password: string;
  is_deleted?: number;
}

export async function POST(request: NextRequest) {
  try {
    // Legge il body della richiesta
    const body: DeleteAccountBody = await request.json();
    const { userId, password } = body;

    // Controlla la presenza dei campi obbligatori
    if (!userId || !password) {
      return NextResponse.json(
        { error: "Tutti i campi sono obbligatori" },
        { status: 400 }
      );
    }

    // Recupera l'utente dal database
    const user = db
      .prepare("SELECT id, password, is_deleted FROM users WHERE id = ?")
      .get(userId) as DbUser | undefined;

    // Se l'utente non esiste, ritorna 404
    if (!user) {
      return NextResponse.json(
        { error: "Utente non trovato" },
        { status: 404 }
      );
    }

    // Se l'account e' gia' eliminato, evita di ripetere l'operazione
    if (user.is_deleted) {
      return NextResponse.json(
        { error: "Account gia' eliminato" },
        { status: 409 }
      );
    }

    // Verifica che la password fornita sia corretta
    const passwordMatch = await bcrypt.compare(password, user.password);

    if (!passwordMatch) {
      return NextResponse.json(
        { error: "La password non e' corretta" },
        { status: 401 }
      );
    }

    // Soft delete: marca l'account come eliminato con timestamp
    db.prepare(
      "UPDATE users SET is_deleted = 1, deleted_at = CURRENT_TIMESTAMP WHERE id = ?"
    ).run(userId);

    // Risposta di successo
    return NextResponse.json({
      message: "Account eliminato con successo"
    });
  } catch (error) {
    // Gestione errori di parsing o DB
    console.error("Errore eliminazione account:", error);
    return NextResponse.json(
      { error: "Errore nell'eliminazione dell'account" },
      { status: 500 }
    );
  }
}
