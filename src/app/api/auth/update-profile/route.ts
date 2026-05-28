/**
 * API Route - Aggiornamento profilo utente
 * POST /api/auth/update-profile
 *
 * Aggiorna i dati anagrafici dell'utente loggato
 */

import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";

interface UpdateProfileBody {
  userId: number;
  nome: string;
  cognome: string;
  email: string;
}

interface DbUser {
  id: number;
  username: string;
  nome: string;
  cognome: string;
  email: string;
  role: string;
  is_deleted?: number;
}

export async function POST(request: NextRequest) {
  try {
    const body: UpdateProfileBody = await request.json();
    const { userId, nome, cognome, email } = body;

    if (!userId || !email) {
      return NextResponse.json(
        { error: "UserId ed email sono obbligatori" },
        { status: 400 }
      );
    }

    // Rimuove spazi bianchi e valida email
    const emailValue = email.trim();

    // Validazione email
    if (!emailValue) {
      return NextResponse.json(
        { error: "Email non valida" },
        { status: 400 }
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(emailValue)) {
      return NextResponse.json(
        { error: "Formato email non valido" },
        { status: 400 }
      );
    }

    // Controlla se l'utente esiste e non è eliminato
    const existingUser = db
      .prepare("SELECT id FROM users WHERE id = ? AND is_deleted = 0")
      .get(userId) as { id: number } | undefined;

    if (!existingUser) {
      return NextResponse.json(
        { error: "Utente non trovato" },
        { status: 404 }
      );
    }

    // Controlla se l'email è già in uso da un altro utente
    const duplicateEmail = db
      .prepare("SELECT id FROM users WHERE email = ? AND id != ? AND is_deleted = 0")
      .get(emailValue, userId) as { id: number } | undefined;

    if (duplicateEmail) {
      return NextResponse.json(
        { error: "Email gia' registrata" },
        { status: 409 }
      );
    }

    // Aggiorna i dati dell'utente
    db.prepare(
      "UPDATE users SET nome = ?, cognome = ?, email = ? WHERE id = ?"
    ).run(nome || "", cognome || "", emailValue, userId);

    // Recupera i dati aggiornati dell'utente
    const updatedUser = db
      .prepare(
        "SELECT id, username, nome, cognome, email, role FROM users WHERE id = ?"
      )
      .get(userId) as DbUser | undefined;

    // Se l'utente aggiornato non viene trovato
    if (!updatedUser) {
      return NextResponse.json(
        { error: "Utente non trovato" },
        { status: 404 }
      );
    }


    // Restituisce i dati aggiornati dell'utente
    return NextResponse.json({
      message: "Account aggiornato con successo",
      user: {
        id: updatedUser.id,
        username: updatedUser.username,
        nome: updatedUser.nome,
        cognome: updatedUser.cognome,
        email: updatedUser.email,
        role: updatedUser.role
      }
    });

  } catch (error) {
    console.error("Errore aggiornamento profilo:", error);
    return NextResponse.json(
      { error: "Errore durante l'aggiornamento" },
      { status: 500 }
    );
  }
}
