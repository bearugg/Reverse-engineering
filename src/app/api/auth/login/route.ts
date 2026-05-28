/**
 * API Route - Login utente
 * POST /api/auth/login
 * 
 * Autentica un utente verificando username/email e password
 * Restituisce i dati utente se l'autenticazione ha successo
 */

import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import bcrypt from 'bcryptjs';

// Tipo per i dati di login
interface LoginBody {
  usernameOrEmail: string;
  password: string;
}

// Tipo per l'utente dal database
interface DbUser {
  id: number;
  username: string;
  nome: string;
  cognome: string;
  email: string;
  password: string;
  role: string;
  is_deleted?: number;
}

export async function POST(request: NextRequest) {
  try {
    // Estrai i dati dal body della richiesta
    const body: LoginBody = await request.json();
    const { usernameOrEmail, password } = body;

    // Validazione campi obbligatori
    if (!usernameOrEmail || !password) {
      return NextResponse.json(
        { error: 'Username/email e password sono obbligatori' },
        { status: 400 }
      );
    }

    // Cerca l'utente per username o email
    const user = db.prepare(
      'SELECT * FROM users WHERE (username = ? OR email = ?) AND is_deleted = 0'
    ).get(usernameOrEmail, usernameOrEmail) as DbUser | undefined;

    // Se l'utente non esiste
    if (!user) {
      return NextResponse.json(
        { error: 'Credenziali non valide' },
        { status: 401 }
      );
    }

    // Verifica la password (bcrypt)
    const passwordMatch = await bcrypt.compare(password, user.password);

    if (!passwordMatch) {
      return NextResponse.json(
        { error: 'Credenziali non valide' },
        { status: 401 }
      );
    }

    // Login riuscito - restituisci dati utente (senza password!)
    return NextResponse.json({
      message: 'Login effettuato con successo!',
      user: {
        id: user.id,
        username: user.username,
        nome: user.nome,
        cognome: user.cognome,
        email: user.email,
        role: user.role
      }
    });

  } catch (error) {
    console.error('Errore login:', error);
    return NextResponse.json(
      { error: 'Errore durante il login' },
      { status: 500 }
    );
  }
}
