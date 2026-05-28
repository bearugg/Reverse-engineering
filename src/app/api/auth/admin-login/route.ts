/**
 * Route API: Admin Login
 * Endpoint: POST /api/auth/admin-login
 * 
 * Gestisce l'autenticazione dell'admin con credenziali
 * Verifica username e password nel database
 * Ritorna i dati dell'admin se le credenziali sono corrette
 */

import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import bcrypt from 'bcryptjs';

export async function POST(request: NextRequest) {
  try {
    // Leggi il body della richiesta
    const { username, password } = await request.json();

    // Validazione input
    if (!username || !password) {
      return NextResponse.json(
        { error: 'Username e password sono obbligatori' },
        { status: 400 }
      );
    }

    // Cerca l'admin nel database
    const admin = db.prepare(
      'SELECT id, username, nome, cognome, email, role, password, is_deleted FROM users WHERE username = ? AND role = ? AND is_deleted = 0'
    ).get(username, 'admin') as { id: number; username: string; nome: string; cognome: string; email: string; role: string; password: string } | undefined;

    // Se l'admin non esiste
    if (!admin) {
      return NextResponse.json(
        { error: 'Credenziali non valide' },
        { status: 401 }
      );
    }

    if (typeof admin.password !== 'string' || !admin.password.startsWith('$2')) {
      return NextResponse.json(
        { error: 'Credenziali non valide' },
        { status: 401 }
      );
    }

    const passwordMatch = await bcrypt.compare(password, admin.password);

    if (!passwordMatch) {
      return NextResponse.json(
        { error: 'Credenziali non valide' },
        { status: 401 }
      );
    }

    // Login riuscito - ritorna i dati dell'admin
    return NextResponse.json({
      success: true,
      admin: {
        id: admin.id,
        username: admin.username,
        nome: admin.nome,
        cognome: admin.cognome,
        email: admin.email,
        role: admin.role
      }
    });

  } catch (error) {
    console.error('Errore durante il login admin:', error);
    return NextResponse.json(
      { error: 'Errore durante il login' },
      { status: 500 }
    );
  }
}
