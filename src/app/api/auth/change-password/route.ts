/**
 * API Route - Cambio password utente
 * POST /api/auth/change-password
 *
 * Verifica la password attuale e aggiorna la password nel database
 */

import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import bcrypt from 'bcryptjs';

interface ChangePasswordBody {
  userId: number;
  currentPassword: string;
  newPassword: string;
}

interface DbUser {
  id: number;
  password: string;
}

export async function POST(request: NextRequest) {
  try {
    const body: ChangePasswordBody = await request.json();
    const { userId, currentPassword, newPassword } = body;

    if (!userId || !currentPassword || !newPassword) {
      return NextResponse.json(
        { error: 'Tutti i campi sono obbligatori' },
        { status: 400 }
      );
    }

    if (newPassword.length < 6) {
      return NextResponse.json(
        { error: 'La nuova password deve essere di almeno 6 caratteri' },
        { status: 400 }
      );
    }

    // Recupera l'utente dal database
    const user = db
      .prepare('SELECT id, password FROM users WHERE id = ?')
      .get(userId) as DbUser | undefined;

    if (!user) {
      return NextResponse.json(
        { error: 'Utente non trovato' },
        { status: 404 }
      );
    }

    // Verifica che la password attuale sia corretta
    const passwordMatch = await bcrypt.compare(currentPassword, user.password);

    if (!passwordMatch) {
      return NextResponse.json(
        { error: 'La password attuale non è corretta' },
        { status: 401 }
      );
    }

    // Hash della nuova password e aggiornamento nel database
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    db.prepare('UPDATE users SET password = ? WHERE id = ?').run(
      hashedPassword,
      userId
    );

    return NextResponse.json({
      message: 'Password aggiornata con successo'
    });
  } catch (error) {
    console.error('Errore cambio password:', error);
    return NextResponse.json(
      { error: 'Errore durante il cambio password' },
      { status: 500 }
    );
  }
}
