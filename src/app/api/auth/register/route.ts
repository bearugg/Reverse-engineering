/**
 * API Route - Registrazione utente
 * POST /api/auth/register
 * 
 * Crea un nuovo utente nel database SQLite
 * con password hashata tramite bcrypt
 */

import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import bcrypt from 'bcryptjs';

// Tipo per i dati di registrazione
interface RegisterBody {
  username: string;
  nome: string;
  cognome: string;
  email: string;
  password: string;
}

export async function POST(request: NextRequest) {
  try {

    // Estrai i dati dal body della richiesta
    const body: RegisterBody = await request.json();
    const { username, nome, cognome, email, password } = body;

    // Validazione campi obbligatori
    if (!username || !nome || !cognome || !email || !password) {
      return NextResponse.json(
        { error: 'Tutti i campi sono obbligatori' },
        { status: 400 }
      );
    }

    // Validazione email formato base
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: 'Formato email non valido' },
        { status: 400 }
      );
    }

    // Validazione password minima
    if (password.length < 6) {
      return NextResponse.json(
        { error: 'La password deve essere di almeno 6 caratteri' },
        { status: 400 }
      );
    }

    // Verifica se username o email esistono già
    const existingUser = db.prepare(
      'SELECT id FROM users WHERE username = ? OR email = ?'
    ).get(username, email);

    if (existingUser) {
      return NextResponse.json(
        { error: 'Username o email già registrati' },
        { status: 409 }
      );
    }

    // Hash della password con bcrypt (10 rounds)
    const hashedPassword = await bcrypt.hash(password, 10);

    // Inserisci nuovo utente nel database
    const stmt = db.prepare(`
      INSERT INTO users (username, nome, cognome, email, password, role)
      VALUES (?, ?, ?, ?, ?, 'user')
    `);

    // Esegui l'inserimento e ottieni l'id del nuovo utente
    const result = stmt.run(username, nome, cognome, email, hashedPassword);

    // Risposta di successo
    return NextResponse.json(
      {
        message: 'Registrazione completata con successo!',
        // Ritorna l'id del nuovo utente creato
        userId: result.lastInsertRowid
      },
      { status: 201 }
    );

  // Gestione errori
  } catch (error) {
    console.error('Errore registrazione:', error);
    return NextResponse.json(
      { error: 'Errore durante la registrazione' },
      { status: 500 }
    );
  }

}
