'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAdmin } from '@/context/AdminContext';
import { FiTrendingUp, FiMessageSquare, FiStar, FiBookmark, FiPlus, FiTrash2, FiDollarSign } from 'react-icons/fi';
import AdminHeader from '@/components/AdminHeader';

interface Comment {
  id: number;
  id_ricetta: number;
  id_utente: number | null;
  parent_id: number | null;
  nome_utente: string | null;
  testo: string;
  created_at: string;
  ricetta_titolo: string;
  utente_username: string | null;
}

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
    anonymousViews: number;
  };
  rankings: {
    topCollection: { id: number; nome: string; views: number } | null;
    topCategory: { id: number; nome: string; views: number } | null;
    topRecipeByViews: { id: number; titolo: string; views: number } | null;
    topRecipesBySaves: Array<{ id: number; titolo: string; saves: number }>;
    topRecipeBySaves: { id: number; titolo: string; saves: number } | null;
    topToolsByPurchases: Array<{ id: number; nome: string; purchases: number }>;
  };
}

/**
 * Pagina Statistiche Admin
 * Mostra KPI e metriche della piattaforma
 */
export default function StatistichePage() {
  const router = useRouter();
  const { admin } = useAdmin();
  
  const [stats, setStats] = useState<StatsData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showCommentsModal, setShowCommentsModal] = useState(false);
  const [allComments, setAllComments] = useState<Comment[]>([]);
  const [deleteCommentId, setDeleteCommentId] = useState<number | null>(null);
  const [deleteUserId, setDeleteUserId] = useState<number | null>(null);

  // Verifica autenticazione admin
  useEffect(() => {
    if (!admin) {
      router.push('/');
    }
  }, [admin, router]);

  // Carica statistiche
  useEffect(() => {
    fetchStats();
  }, []);

  // Funzione per caricare le statistiche dall'API
  const fetchStats = async () => {
    try {
      setIsLoading(true);
      const response = await fetch('/api/admin/stats');
      const data = await response.json();
      setStats(data);
    } catch {
      console.error('Errore nel caricamento statistiche');
    } finally {
      setIsLoading(false);
    }
  };

  const fetchAllComments = async () => {
    try {
      const response = await fetch('/api/admin/comments');
      const data = await response.json();
      // Verifica che data sia un array
      if (Array.isArray(data)) {
        setAllComments(data);
      } else {
        console.error('Risposta non valida:', data);
        setAllComments([]);
      }
    } catch (error) {
      console.error('Errore nel caricamento commenti:', error);
      setAllComments([]);
    }
  };

  const handleDeleteComment = async (commentId: number) => {
    try {
      const response = await fetch('/api/admin/comments', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: commentId })
      });

      if (response.ok) {
        setAllComments(allComments.filter(c => c.id !== commentId));
        setDeleteCommentId(null);
        // Ricarica le statistiche per aggiornare il conteggio
        fetchStats();
      }
    } catch {
      console.error('Errore nell\'eliminazione del commento');
    }
  };

  const handleDeleteUser = async (userId: number) => {
    try {
      const response = await fetch('/api/admin/users', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: userId })
      });

      if (response.ok) {
        setDeleteUserId(null);
        // Ricarica le statistiche per aggiornare la lista utenti
        fetchStats();
      }
    } catch {
      console.error('Errore nell\'eliminazione dell\'utente');
    }
  };

  const openCommentsModal = () => {
    fetchAllComments();
    setShowCommentsModal(true);
  };

  if (!admin) return null;

  return (
    <div id="top" className="min-h-screen bg-white">
      <AdminHeader activePage="statistiche" />

      <div className="max-w-7xl mx-auto px-4 md:px-8 py-8">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-slate-900">Statistiche e KPI</h2>
          <p className="text-slate-600 text-sm mt-1">
            Monitora le performance della piattaforma in tempo reale
          </p>
        </div>


        {/*---------------------------------------- Navigazione rapida desktop ----------------------------------------*/}
        <div className="hidden md:block">
          <div className="fixed top-1/2 left-4 lg:left-6 z-40 w-40 lg:w-44 -translate-y-1/2 rounded-2xl border border-slate-200/80 bg-white/95 backdrop-blur shadow-sm p-3">
            <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Vai a</div>
            <nav className="mt-3 flex flex-col gap-2 text-sm">
              <a
                href="#top"
                className="px-3 py-2 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-900 hover:text-white transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-300"
              >
                Statistiche
              </a>
              <a
                href="#guadagni"
                className="px-3 py-2 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-900 hover:text-white transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-300"
              >
                Guadagni
              </a>
              <a
                href="#utenti"
                className="px-3 py-2 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-900 hover:text-white transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-300"
              >
                Utenti
              </a>
              <a
                href="#classifiche"
                className="px-3 py-2 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-900 hover:text-white transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-300"
              >
                Classifiche
              </a>
            </nav>
          </div>
        </div>

        {isLoading ? (
          <div className="bg-white border border-slate-200 rounded-lg p-8 text-center">
            <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-slate-300 border-t-[#d2332e]"></div>
            <p className="mt-3 text-slate-600">Caricamento statistiche...</p>
          </div>
        ) : stats ? (
          <>
            {/* Statistiche di Oggi */}
            <div id="oggi" className="mb-6 scroll-mt-44">
              <h3 className="text-lg font-bold text-slate-900 mb-3 flex items-center gap-2">
                <FiTrendingUp className="h-5 w-5 text-[#d2332e]" />
                Oggi
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Nuove Ricette */}
                <div className="bg-gradient-to-br from-blue-50 to-blue-100 border border-blue-200 rounded-lg p-5">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-blue-700 text-sm font-semibold">Nuove Ricette</p>
                    <FiPlus className="h-5 w-5 text-blue-600" />
                  </div>
                  <p className="text-3xl font-bold text-blue-900">{stats.today.recipes}</p>
                  <p className="text-blue-600 text-xs mt-1">Aggiunte oggi</p>
                </div>

                {/* Commenti */}
                <div className="bg-gradient-to-br from-green-50 to-green-100 border border-green-200 rounded-lg p-5">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-green-700 text-sm font-semibold">Commenti</p>
                    <FiMessageSquare className="h-5 w-5 text-green-600" />
                  </div>
                  <p className="text-3xl font-bold text-green-900">{stats.today.comments}</p>
                  <p className="text-green-600 text-xs mt-1">Pubblicati oggi</p>
                </div>

                {/* Valutazioni */}
                <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 border border-yellow-200 rounded-lg p-5">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-yellow-700 text-sm font-semibold">Valutazioni</p>
                    <FiStar className="h-5 w-5 text-yellow-600" />
                  </div>
                  <p className="text-3xl font-bold text-yellow-900">{stats.today.ratings}</p>
                  <p className="text-yellow-600 text-xs mt-1">
                    {/*Se ci sono valutazioni, mostra la media, altrimenti indica che non ci sono valutazioni*/}
                    {stats.today.avgRating > 0 ? `Media: ${stats.today.avgRating} ⭐` : 'Nessuna valutazione'}
                  </p>
                </div>

                {/* Ricette Salvate */}
                <div className="bg-gradient-to-br from-purple-50 to-purple-100 border border-purple-200 rounded-lg p-5">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-purple-700 text-sm font-semibold">Ricette Salvate</p>
                    <FiBookmark className="h-5 w-5 text-purple-600" />
                  </div>
                  <p className="text-3xl font-bold text-purple-900">{stats.today.savedRecipes}</p>
                  <p className="text-purple-600 text-xs mt-1">Salvate oggi</p>
                </div>
              </div>
            </div>

            {/* Statistiche del Mese */}
            <div id="mese" className="mb-6 scroll-mt-44">
              <h3 className="text-lg font-bold text-slate-900 mb-3">Questo Mese</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Nuove Ricette Mensili */}
                <div className="bg-white border border-slate-200 rounded-lg p-5">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-slate-700 text-sm font-semibold">Nuove Ricette</p>
                    <FiPlus className="h-5 w-5 text-slate-600" />
                  </div>
                  <p className="text-3xl font-bold text-slate-900">{stats.month.recipes}</p>
                  <p className="text-slate-600 text-xs mt-1">Aggiunte questo mese</p>
                </div>

                {/* Commenti Mensili */}
                <div className="bg-white border border-slate-200 rounded-lg p-5">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-slate-700 text-sm font-semibold">Commenti</p>
                    <FiMessageSquare className="h-5 w-5 text-slate-600" />
                  </div>
                  <p className="text-3xl font-bold text-slate-900">{stats.month.comments}</p>
                  <p className="text-slate-600 text-xs mt-1">Pubblicati questo mese</p>
                </div>

                {/* Valutazioni Mensili */}
                <div className="bg-white border border-slate-200 rounded-lg p-5">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-slate-700 text-sm font-semibold">Valutazioni</p>
                    <FiStar className="h-5 w-5 text-slate-600" />
                  </div>
                  <p className="text-3xl font-bold text-slate-900">{stats.month.ratings}</p>
                  <p className="text-slate-600 text-xs mt-1">
                    {stats.month.avgRating > 0 ? `Media: ${stats.month.avgRating} ⭐` : 'Nessuna valutazione'}
                  </p>
                </div>

                {/* Ricette Salvate Mensili */}
                <div className="bg-white border border-slate-200 rounded-lg p-5">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-slate-700 text-sm font-semibold">Ricette Salvate</p>
                    <FiBookmark className="h-5 w-5 text-slate-600" />
                  </div>
                  <p className="text-3xl font-bold text-slate-900">{stats.month.savedRecipes}</p>
                  <p className="text-slate-600 text-xs mt-1">Salvate questo mese</p>
                </div>
              </div>
            </div>

            {/* Riepilogo */}
            <div id="riepilogo" className="scroll-mt-44">
              <h3 className="text-lg font-bold text-slate-900 mb-3">Riepilogo</h3>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
                  <p className="text-slate-600 text-sm font-semibold">Nuove Ricette</p>
                  <p className="text-2xl font-bold text-slate-900 mt-2">{stats.totals.recipes}</p>
                </div>
                <div 
                  className="bg-slate-50 border border-slate-200 rounded-lg p-4 cursor-pointer hover:bg-slate-100 transition"
                  onClick={openCommentsModal}
                  title="Clicca per visualizzare tutti i commenti"
                >
                  <p className="text-slate-600 text-sm font-semibold">Commenti</p>
                  <p className="text-2xl font-bold text-slate-900 mt-2">{stats.totals.comments}</p>
                  <p className="text-xs text-slate-500 mt-1">Clicca per gestire</p>
                </div>
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
                  <p className="text-slate-600 text-sm font-semibold">Valutazioni</p>
                  <p className="text-2xl font-bold text-slate-900 mt-2">{stats.totals.ratings}</p>
                </div>
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
                  <p className="text-slate-600 text-sm font-semibold">Ricette Salvate</p>
                  <p className="text-2xl font-bold text-slate-900 mt-2">{stats.totals.savedRecipes}</p>
                </div>
              </div>
            </div>

            {/* Sezione Guadagni CPM */}
            <div id="guadagni" className="mt-8 scroll-mt-44">
              <h3 className="text-lg font-bold text-slate-900 mb-3 flex items-center gap-2">
                <FiDollarSign className="h-5 w-5 text-green-600" />
                Guadagni Pubblicitari
              </h3>
              <div className="bg-gradient-to-br from-green-50 to-emerald-100 border border-green-200 rounded-lg p-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <p className="text-green-700 text-sm font-semibold mb-2">Visualizzazioni Totali</p>
                    <p className="text-3xl font-bold text-green-900">{stats.revenue.totalViews}</p>
                    <p className="text-xs text-green-600 mt-1">Pagine visualizzate</p>
                  </div>
                  <div>
                    <p className="text-green-700 text-sm font-semibold mb-2">CPM</p>
                    <p className="text-3xl font-bold text-green-900">€{stats.revenue.cpm.toFixed(2)}</p>
                    <p className="text-xs text-green-600 mt-1">Per 1000 visualizzazioni</p>
                  </div>
                  <div>
                    <p className="text-green-700 text-sm font-semibold mb-2">Guadagno Totale</p>
                    {/* Usa toLocaleString per formattare il numero con separatore delle migliaia e 2 decimali */}
                    <p className="text-3xl font-bold text-green-900">€{stats.revenue.totalRevenue.toLocaleString('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                    <p className="text-xs text-green-600 mt-1">Guadagno stimato</p>
                  </div>
                </div>
                <div className="mt-4 pt-4 border-t border-green-200">
                  <p className="text-xs text-green-700">
                    📢 Gli annunci pubblicitari sono forniti da <span className="font-bold">Talks Media</span>
                  </p>
                </div>
              </div>
            </div>

            {/* Utenti */}
            <div id="utenti" className="mt-8 scroll-mt-44">
              <h3 className="text-lg font-bold text-slate-900 mb-3">Utenti</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-white border border-slate-200 rounded-lg p-5">
                  <p className="text-slate-600 text-sm font-semibold">Elenco Utenti Registrati</p>
                  <p className="text-3xl font-bold text-slate-900 mt-2">{stats.users.registered.length}</p>
                  <p className="text-slate-500 text-xs mt-1">Utenti con account attivo</p>
                </div>
                <div className="bg-white border border-slate-200 rounded-lg p-5">
                  <p className="text-slate-600 text-sm font-semibold">Utenti Non Registrati</p>
                  <p className="text-3xl font-bold text-slate-900 mt-2">{stats.users.anonymousViews}</p>
                  <p className="text-slate-500 text-xs mt-1">Visite anonime tracciate</p>
                </div>
              </div>

              <div className="mt-4 bg-white border border-slate-200 rounded-lg overflow-hidden">
                <div className="px-4 py-3 border-b border-slate-200">
                  <h4 className="text-sm font-bold text-slate-900">Elenco utenti registrati</h4>
                </div>
                {stats.users.registered.length === 0 ? (
                  <div className="p-4 text-sm text-slate-600">Nessun utente registrato.</div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="bg-slate-50 border-b border-slate-200">
                        <tr>
                          <th className="text-left px-4 py-3 font-semibold text-slate-700">ID</th>
                          <th className="text-left px-4 py-3 font-semibold text-slate-700">Username</th>
                          <th className="text-left px-4 py-3 font-semibold text-slate-700">Nome</th>
                          <th className="text-left px-4 py-3 font-semibold text-slate-700">Cognome</th>
                          <th className="text-left px-4 py-3 font-semibold text-slate-700">Email</th>
                          <th className="text-left px-4 py-3 font-semibold text-slate-700">Registrazione</th>
                          <th className="text-center px-4 py-3 font-semibold text-slate-700">Azioni</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {/* Mappa gli utenti registrati in righe della tabella */}
                        {stats.users.registered.map((u) => (
                          <tr key={u.id} className="hover:bg-slate-50">
                            <td className="px-4 py-3 text-slate-700 font-semibold">{u.id}</td>
                            <td className="px-4 py-3 text-slate-700">{u.username}</td>
                            <td className="px-4 py-3 text-slate-700">{u.nome}</td>
                            <td className="px-4 py-3 text-slate-700">{u.cognome}</td>
                            <td className="px-4 py-3 text-slate-700">{u.email}</td>
                            <td className="px-4 py-3 text-slate-700">
                              {new Date(u.created_at).toLocaleDateString('it-IT')}
                            </td>
                            <td className="px-4 py-3 text-center">
                              {deleteUserId === u.id ? (
                                <div className="flex gap-1 justify-center">
                                  <button
                                    onClick={() => handleDeleteUser(u.id)}
                                    className="bg-red-100 text-red-600 hover:bg-red-200 px-2 py-1 rounded text-xs font-semibold transition"
                                  >
                                    Conferma
                                  </button>
                                  <button
                                    onClick={() => setDeleteUserId(null)}
                                    className="bg-slate-100 text-slate-600 hover:bg-slate-200 px-2 py-1 rounded text-xs font-semibold transition"
                                  >
                                    Annulla
                                  </button>
                                </div>
                              ) : (
                                <button
                                  onClick={() => setDeleteUserId(u.id)}
                                  className="inline-flex items-center gap-1 bg-red-50 text-red-600 hover:bg-red-100 px-3 py-1 rounded-lg font-semibold text-xs transition"
                                  title="Elimina utente"
                                >
                                  <FiTrash2 className="h-3 w-3" />
                                  Elimina
                                </button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>

            {/* Classifiche */}
            <div id="classifiche" className="mt-8 scroll-mt-44">
              <h3 className="text-lg font-bold text-slate-900 mb-3">Classifiche</h3>
              <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-4 gap-4">
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
                  <p className="text-slate-600 text-sm font-semibold">Raccolta più visualizzata</p>
                  <p className="text-lg font-bold text-slate-900 mt-2">
                    {stats.rankings.topCollection?.nome || 'N/D'}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    {stats.rankings.topCollection ? `${stats.rankings.topCollection.views} visualizzazioni` : 'Nessun dato'}
                  </p>
                </div>
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
                  <p className="text-slate-600 text-sm font-semibold">Categoria più visualizzata</p>
                  <p className="text-lg font-bold text-slate-900 mt-2">
                    {stats.rankings.topCategory?.nome || 'N/D'}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    {stats.rankings.topCategory ? `${stats.rankings.topCategory.views} visualizzazioni` : 'Nessun dato'}
                  </p>
                </div>
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
                  <p className="text-slate-600 text-sm font-semibold">Ricetta più visualizzata</p>
                  <p className="text-lg font-bold text-slate-900 mt-2">
                    {stats.rankings.topRecipeByViews?.titolo || 'N/D'}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    {stats.rankings.topRecipeByViews ? `${stats.rankings.topRecipeByViews.views} visualizzazioni` : 'Nessun dato'}
                  </p>
                </div>
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
                  <p className="text-slate-600 text-sm font-semibold">Ricetta più salvata</p>
                  <p className="text-lg font-bold text-slate-900 mt-2">
                    {stats.rankings.topRecipeBySaves?.titolo || 'N/D'}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    {stats.rankings.topRecipeBySaves ? `${stats.rankings.topRecipeBySaves.saves} salvataggi` : 'Nessun dato'}
                  </p>
                </div>
              </div>
            </div>

            {/* Liste dettagliate */}
            <div id="liste-dettagliate" className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-4 scroll-mt-44">
              <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
                <div className="px-4 py-3 border-b border-slate-200">
                  <h4 className="text-sm font-bold text-slate-900">Ricette più salvate</h4>
                </div>
                {stats.rankings.topRecipesBySaves.length === 0 ? (
                  <div className="p-4 text-sm text-slate-600">Nessun salvataggio disponibile.</div>
                ) : (
                  <ul className="divide-y divide-slate-200">
                    {stats.rankings.topRecipesBySaves.map((r) => (
                      <li key={r.id} className="px-4 py-3 flex items-center justify-between">
                        <span className="text-slate-700 font-semibold">{r.titolo}</span>
                        <span className="text-slate-500 text-sm">{r.saves} salvataggi</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              
              <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
                <div className="px-4 py-3 border-b border-slate-200">
                  <h4 className="text-sm font-bold text-slate-900">Strumenti più acquistati</h4>
                </div>
                {stats.rankings.topToolsByPurchases.length === 0 ? (
                  <div className="p-4 text-sm text-slate-600">Nessun acquisto disponibile.</div>
                ) : (
                  <ul className="divide-y divide-slate-200">
                    {stats.rankings.topToolsByPurchases.map((t) => (
                      <li key={t.id} className="px-4 py-3 flex items-center justify-between">
                        <span className="text-slate-700 font-semibold">{t.nome}</span>
                        <span className="text-slate-500 text-sm">{t.purchases} acquisti</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </>
        ) : (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-600">
            Errore nel caricamento delle statistiche
          </div>
        )}

        {/* Modal Commenti */}
        {showCommentsModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg max-w-5xl w-full max-h-[90vh] overflow-hidden flex flex-col">
              <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                <h3 className="text-xl font-bold text-slate-900">Tutti i Commenti</h3>
                <button
                  onClick={() => setShowCommentsModal(false)}
                  className="text-slate-400 hover:text-slate-600 text-2xl"
                >
                  ×
                </button>
              </div>
              <div className="overflow-y-auto flex-1 p-6">
                {allComments.length === 0 ? (
                  <div className="text-center py-8 text-slate-600">
                    Nessun commento disponibile
                  </div>
                ) : (
                  <div className="space-y-4">
                    {allComments.map((comment) => (
                      <div key={comment.id} className="bg-slate-50 border border-slate-200 rounded-lg p-4">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <span className="font-semibold text-slate-900">
                                {comment.utente_username || comment.nome_utente || 'Utente Anonimo'}
                              </span>
                              <span className="text-xs text-slate-500">
                                {new Date(comment.created_at).toLocaleDateString('it-IT', {
                                  year: 'numeric',
                                  month: 'long',
                                  day: 'numeric',
                                  hour: '2-digit',
                                  minute: '2-digit'
                                })}
                              </span>
                            </div>
                            <p className="text-slate-700 mb-2">{comment.testo}</p>
                            <div className="flex items-center gap-2 text-xs">
                              <span className="text-slate-500">
                                Ricetta: <span className="font-semibold text-slate-700">{comment.ricetta_titolo}</span>
                              </span>
                              {comment.parent_id && (
                                <span className="text-slate-500">• Risposta</span>
                              )}
                            </div>
                          </div>
                          <div>
                            {deleteCommentId === comment.id ? (
                              <div className="flex gap-1">
                                <button
                                  onClick={() => handleDeleteComment(comment.id)}
                                  className="bg-red-100 text-red-600 hover:bg-red-200 px-2 py-1 rounded text-xs font-semibold transition"
                                >
                                  Conferma
                                </button>
                                <button
                                  onClick={() => setDeleteCommentId(null)}
                                  className="bg-slate-100 text-slate-600 hover:bg-slate-200 px-2 py-1 rounded text-xs font-semibold transition"
                                >
                                  Annulla
                                </button>
                              </div>
                            ) : (
                              <button
                                onClick={() => setDeleteCommentId(comment.id)}
                                className="inline-flex items-center gap-1 bg-red-50 text-red-600 hover:bg-red-100 px-3 py-2 rounded-lg font-semibold text-xs transition"
                                title="Elimina commento"
                              >
                                <FiTrash2 className="h-3 w-3" />
                                Elimina
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div className="px-6 py-4 border-t border-slate-200 flex justify-end">
                <button
                  onClick={() => setShowCommentsModal(false)}
                  className="bg-slate-200 text-slate-700 px-6 py-2 rounded-lg font-semibold hover:bg-slate-300 transition"
                >
                  Chiudi
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
