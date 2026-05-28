/**
 * API Admin - Statistiche KPI
 * Fornisce statistiche aggregate per la dashboard admin:
 * - Dati di oggi (giornalieri)
 * - Dati del mese corrente
 * - Confronti e metriche chiave
 */

import { NextResponse } from 'next/server';
import db from '@/lib/db';

interface StatsData {
  today: {
    recipes: number;
    comments: number;
    ratings: number;
    savedRecipes: number;
    avgRating: number;
  };
  month: {
    recipes: number;
    comments: number;
    ratings: number;
    savedRecipes: number;
    avgRating: number;
  };
  totals: {
    recipes: number;
    comments: number;
    ratings: number;
    users: number;
    savedRecipes: number;
    totalViews: number;
  };
  revenue: {
    totalViews: number;
    cpm: number;
    totalRevenue: number;
  };
  users: {
    registered: Array<{
      id: number;
      username: string;
      nome: string;
      cognome: string;
      email: string;
      created_at: string;
    }>;
    
    // Conteggio delle visualizzazioni da utenti anonimi (non loggati)
    anonymousViews: number;

  };
  rankings: {
    topCollection: { id: number; nome: string; views: number } | null; // La raccolta più vista
    topCategory: { id: number; nome: string; views: number } | null; // La categoria più vista
    topRecipeByViews: { id: number; titolo: string; views: number } | null; // La ricetta più vista
    topRecipesBySaves: Array<{ id: number; titolo: string; saves: number }>; // Le 5 ricette più salvate
    topRecipeBySaves: { id: number; titolo: string; saves: number } | null; // La ricetta più salvata (per evidenziarla in dashboard)
    topToolsByPurchases: Array<{ id: number; nome: string; purchases: number }>; // I 5 strumenti più acquistati
  };
}

export async function GET() {
  try {

    const today = new Date();//data di oggi
    const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate()); 
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1); 

    // Formatta date in ISO per SQLite
    const todayStr = startOfDay.toISOString();
    const monthStr = startOfMonth.toISOString();

    // ===== STATISTICHE DI OGGI =====
    
    // Ricette create oggi
    const recipesToday = db.prepare(`
      SELECT COUNT(*) as count 
      FROM ricette 
      WHERE created_at >= ?
    `).get(todayStr) as { count: number };

    // Commenti di oggi
    const commentsToday = db.prepare(`
      SELECT COUNT(*) as count 
      FROM commenti 
      WHERE created_at >= ?
    `).get(todayStr) as { count: number };

    // Valutazioni di oggi
    const ratingsToday = db.prepare(`
      SELECT COUNT(*) as count, AVG(voto) as avg 
      FROM valutazioni 
      WHERE created_at >= ?
    `).get(todayStr) as { count: number; avg: number | null };

    // Ricette salvate oggi
    const savedToday = db.prepare(`
      SELECT COUNT(*) as count 
      FROM ricette_salvate 
      WHERE data_salvataggio >= ?
    `).get(todayStr) as { count: number };

    // ===== STATISTICHE DEL MESE =====
    
    // Ricette create questo mese
    const recipesMonth = db.prepare(`
      SELECT COUNT(*) as count 
      FROM ricette 
      WHERE created_at >= ?
    `).get(monthStr) as { count: number };

    // Commenti del mese
    const commentsMonth = db.prepare(`
      SELECT COUNT(*) as count 
      FROM commenti 
      WHERE created_at >= ?
    `).get(monthStr) as { count: number };

    // Valutazioni del mese
    const ratingsMonth = db.prepare(`
      SELECT COUNT(*) as count, AVG(voto) as avg 
      FROM valutazioni 
      WHERE created_at >= ?
    `).get(monthStr) as { count: number; avg: number | null };

    // Ricette salvate questo mese
    const savedMonth = db.prepare(`
      SELECT COUNT(*) as count 
      FROM ricette_salvate 
      WHERE data_salvataggio >= ?
    `).get(monthStr) as { count: number };

    // ===== STATISTICHE TOTALI =====
    
    const totalRecipes = db.prepare(`SELECT COUNT(*) as count FROM ricette`).get() as { count: number };
    const totalComments = db.prepare(`SELECT COUNT(*) as count FROM commenti WHERE deleted_at IS NULL`).get() as { count: number };
    const totalRatings = db.prepare(`SELECT COUNT(*) as count FROM valutazioni`).get() as { count: number };
    const totalUsers = db.prepare(`SELECT COUNT(*) as count FROM users WHERE role = 'user'`).get() as { count: number };
    const totalSaved = db.prepare(`SELECT COUNT(*) as count FROM ricette_salvate`).get() as { count: number };

    // ===== CALCOLO GUADAGNI CPM =====
    // Calcola tutte le visualizzazioni (ricette, categorie, raccolte)
    const recipeViews = db.prepare(`SELECT COUNT(*) as count FROM ricette_visualizzazioni`).get() as { count: number };
    const categoryViews = db.prepare(`SELECT COUNT(*) as count FROM categorie_visualizzazioni`).get() as { count: number };
    const collectionViews = db.prepare(`SELECT COUNT(*) as count FROM raccolte_visualizzazioni`).get() as { count: number };
    
    const totalViews = (recipeViews?.count || 0) + (categoryViews?.count || 0) + (collectionViews?.count || 0);
    const CPM = 2.5; // Cost Per Mille (€2.50 per 1000 visualizzazioni)
    const totalRevenue = (totalViews / 1000) * CPM;

    // ===== UTENTI =====
    const registeredUsers = db.prepare(`
      SELECT id, username, nome, cognome, email, created_at
      FROM users
      WHERE role = 'user'
      ORDER BY datetime(created_at) DESC
    `).all() as StatsData['users']['registered'];

    // ===== VISUALIZZAZIONI ANONIME =====
    // Conteggia i view da utenti NON loggati (senza JWT nel browser)
    // Senza JWT → userId = null → id_utente = NULL nel database
    // Non è fittizia: è il meccanismo realistico su cui si basano tutti i siti per tracciare visitatori anonimi
    const anonymousRecipeViews = db.prepare(`
      SELECT COUNT(*) as count FROM ricette_visualizzazioni WHERE id_utente IS NULL
    `).get() as { count: number };
    const anonymousCategoryViews = db.prepare(`
      SELECT COUNT(*) as count FROM categorie_visualizzazioni WHERE id_utente IS NULL
    `).get() as { count: number };
    const anonymousCollectionViews = db.prepare(`
      SELECT COUNT(*) as count FROM raccolte_visualizzazioni WHERE id_utente IS NULL
    `).get() as { count: number };

    const anonymousViews =
      (anonymousRecipeViews?.count || 0) +
      (anonymousCategoryViews?.count || 0) +
      (anonymousCollectionViews?.count || 0);

    // ===== CLASSIFICHE =====
    const topCollection = db.prepare(`
      SELECT r.id, r.nome, COUNT(v.id) as views
      FROM raccolte r
      LEFT JOIN raccolte_visualizzazioni v ON v.id_raccolta = r.id
      GROUP BY r.id
      ORDER BY views DESC
      LIMIT 1
    `).get() as { id: number; nome: string; views: number } | undefined;

    const topCategory = db.prepare(`
      SELECT c.id, c.nome, COUNT(v.id) as views
      FROM categorie c
      LEFT JOIN categorie_visualizzazioni v ON v.id_categoria = c.id
      GROUP BY c.id
      ORDER BY views DESC
      LIMIT 1
    `).get() as { id: number; nome: string; views: number } | undefined;

    const topRecipeByViews = db.prepare(`
      SELECT r.id, r.titolo, COUNT(v.id) as views
      FROM ricette r
      LEFT JOIN ricette_visualizzazioni v ON v.id_ricetta = r.id
      GROUP BY r.id
      ORDER BY views DESC
      LIMIT 1
    `).get() as { id: number; titolo: string; views: number } | undefined;

    const topRecipesBySaves = db.prepare(`
      SELECT r.id, r.titolo, COUNT(rs.id_ricetta) as saves
      FROM ricette r
      LEFT JOIN ricette_salvate rs ON rs.id_ricetta = r.id
      GROUP BY r.id
      ORDER BY saves DESC
      LIMIT 5
    `).all() as Array<{ id: number; titolo: string; saves: number }>;

    // Per evidenziare il più salvato in cima alla dashboard
    const topRecipeBySaves = topRecipesBySaves.length > 0 ? topRecipesBySaves[0] : null;

    const topToolsByPurchases = db.prepare(`
      SELECT s.id, s.nome, COUNT(a.id) as purchases
      FROM strumenti s
      LEFT JOIN strumenti_acquisti a ON a.id_strumento = s.id
      GROUP BY s.id
      ORDER BY purchases DESC
      LIMIT 5
    `).all() as Array<{ id: number; nome: string; purchases: number }>;

    // Costruisci risposta
    const stats: StatsData = {
      today: {
        recipes: recipesToday.count,
        comments: commentsToday.count,
        ratings: ratingsToday.count,
        savedRecipes: savedToday.count,
        avgRating: ratingsToday.avg ? Number(ratingsToday.avg.toFixed(1)) : 0,
      },
      month: {
        recipes: recipesMonth.count,
        comments: commentsMonth.count,
        ratings: ratingsMonth.count,
        savedRecipes: savedMonth.count,
        avgRating: ratingsMonth.avg ? Number(ratingsMonth.avg.toFixed(1)) : 0,
      },
      totals: {
        recipes: totalRecipes.count,
        comments: totalComments.count,
        ratings: totalRatings.count,
        users: totalUsers.count,
        savedRecipes: totalSaved.count,
        totalViews: totalViews,
      },
      revenue: {
        totalViews: totalViews,
        cpm: CPM,
        totalRevenue: Number(totalRevenue.toFixed(2)),
      },
      users: {
        registered: registeredUsers,
        anonymousViews,
      },
      rankings: {
        // Assicura che views e saves siano numeri (SQLite può restituire stringhe)
        topCollection: topCollection ? { ...topCollection, views: Number(topCollection.views) } : null,
        topCategory: topCategory ? { ...topCategory, views: Number(topCategory.views) } : null,
        topRecipeByViews: topRecipeByViews ? { ...topRecipeByViews, views: Number(topRecipeByViews.views) } : null,
        topRecipesBySaves: topRecipesBySaves.map((r) => ({ ...r, saves: Number(r.saves) })),
        topRecipeBySaves: topRecipeBySaves ? { ...topRecipeBySaves, saves: Number(topRecipeBySaves.saves) } : null,
        topToolsByPurchases: topToolsByPurchases.map((t) => ({ ...t, purchases: Number(t.purchases) })),
      },
    };

    return NextResponse.json(stats);
  } catch (error) {
    console.error('Errore nel recupero delle statistiche:', error);
    return NextResponse.json(
      { error: 'Errore nel recupero delle statistiche' },
      { status: 500 }
    );
  }
}
