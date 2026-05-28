'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAdmin } from '@/context/AdminContext';
import { FiEdit2, FiTrash2, FiPlus } from 'react-icons/fi';
import AdminHeader from '@/components/AdminHeader';

interface Recipe {
  id: number;
  titolo: string;
  difficolta: string | null;
  porzioni: number | null;
  tempo_totale: number;
  categoria: string;
  autore: string | null;
}

/**
 * Admin Ricette
 * Pagina per la gestione delle ricette (CRUD)
 * - Visualizza liste ricette
 * - Permette di creare, modificare e eliminare ricette
 * - Protetta da autenticazione admin
 */
export default function AdminRicette() {
  const router = useRouter();
  const { admin } = useAdmin();
  
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState<number | null>(null);

  const difficultySummary = (() => {
    
    //reduce per contare le difficoltà e trovare quella più frequente
    const counts = recipes.reduce(
      (acc, recipe) => {
        if (recipe.difficolta === 'difficile') acc.difficile += 1;
        if (recipe.difficolta === 'media') acc.media += 1;
        if (recipe.difficolta === 'facile') acc.facile += 1;
        return acc;
      },
      { facile: 0, media: 0, difficile: 0 }
    );

    const entries: Array<[string, number]> = [
      ['Difficile', counts.difficile],
      ['Media', counts.media],
      ['Facile', counts.facile]
    ];

    // Ordina per frequenza decrescente e prendi la più frequente
    entries.sort((a, b) => b[1] - a[1]);

    // Se non ci sono ricette o tutte hanno difficoltà null, mostra "Facile" come default
    return entries[0][1] > 0 ? entries[0][0] : 'Facile';
  })();

  // Verifica autenticazione admin al caricamento
  useEffect(() => {
    if (!admin) {
      router.push('/');
    }
  }, [admin, router]);

  // Carica ricette
  useEffect(() => {
    fetchRecipes();
  }, []);

  /**
   * Carica tutte le ricette dal server
   */
  const fetchRecipes = async () => {
    try {
      setIsLoading(true);
      const response = await fetch('/api/recipes');
      const data = await response.json();
      setRecipes(data);
      setError('');
    } catch {
      setError('Errore nel caricamento ricette');
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Elimina una ricetta
   */
  const handleDelete = async (id: number) => {
    try {
      const response = await fetch('/api/recipes', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id })
      });

      if (response.ok) {
        // Rimuove la ricetta eliminata dalla lista senza ricaricare
        setRecipes(recipes.filter(r => r.id !== id));
        setDeleteConfirm(null);
      } else {
        setError('Errore nell\'eliminazione ricetta');
      }
    } catch {
      setError('Errore di connessione');
    }
  };

  if (!admin) return null;

  return (
    <div className="min-h-screen bg-white">
      {/* Header Dashboard */}
      <AdminHeader activePage="ricette" />

      {/* Contenuto */}
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-8">

        {/* Sezione Titolo e Azioni */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Gestione Ricette</h2>
            <p className="text-slate-600 text-sm mt-1">
              Visualizza, modifica e gestisci tutte le ricette ({recipes.length})
            </p>
          </div>
          <Link
            href="/admin/ricette/new"
            className="flex items-center gap-2 bg-[#d2332e] text-white px-6 py-3 rounded-lg font-semibold hover:bg-[#b91f1a] transition"
          >
            <FiPlus className="h-5 w-5" />
            <span>Aggiungi Ricetta</span>
          </Link>
        </div>

        {/* Messaggi di errore */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        {/* Info Statistiche */}
        {recipes.length > 0 && (
          <div className="mb-8 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
              <p className="text-slate-600 text-sm font-semibold">Totale Ricette</p>
              <p className="text-3xl font-bold text-slate-900 mt-2">{recipes.length}</p>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
              <p className="text-slate-600 text-sm font-semibold">Ricette con Categoria</p>
              <p className="text-3xl font-bold text-slate-900 mt-2">
                {recipes.filter(r => r.categoria).length}
              </p>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
              <p className="text-slate-600 text-sm font-semibold">Difficoltà più frequente:</p>
              <p className="text-3xl font-bold text-slate-900 mt-2">
                {difficultySummary}
              </p>
            </div>
          </div>
        )}

        {/* Tabella Ricette */}
        <div className="bg-white border border-slate-200 rounded-lg overflow-hidden shadow-sm">
          {isLoading ? (
            <div className="p-8 text-center text-slate-600">
              <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-slate-300 border-t-[#d2332e]"></div>
              <p className="mt-3">Caricamento ricette...</p>
            </div>
          ) : recipes.length === 0 ? (
            <div className="p-8 text-center text-slate-600">
              <p className="text-lg font-semibold mb-3">Nessuna ricetta trovata</p>
              <Link
                href="/admin/ricette/new"
                className="text-[#d2332e] hover:underline font-semibold"
              >
                Crea la prima ricetta
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                {/* Header Tabella */}
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-bold text-slate-900">ID</th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-slate-900">Titolo</th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-slate-900">Categoria</th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-slate-900">Difficoltà</th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-slate-900">Porzioni</th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-slate-900">Tempo Totale</th>
                    <th className="px-6 py-4 text-center text-sm font-bold text-slate-900">Azioni</th>
                  </tr>
                </thead>

                {/* Body Tabella */}
                <tbody className="divide-y divide-slate-200">
                  {recipes.map((recipe) => (
                    <tr key={recipe.id} className="hover:bg-slate-50 transition">
                      <td className="px-6 py-4 text-sm text-slate-900 font-semibold">{recipe.id}</td>
                      <td className="px-6 py-4 text-sm text-slate-900 font-semibold max-w-xs truncate">
                        {recipe.titolo}
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-700">{recipe.categoria || '-'}</td>
                      <td className="px-6 py-4 text-sm text-slate-700">
                        <span className="px-3 py-1 bg-slate-100 rounded-full text-xs font-semibold text-slate-700">
                          {recipe.difficolta || '-'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-700">
                        {recipe.porzioni ? `${recipe.porzioni} pers.` : '-'}
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-700">
                        {recipe.tempo_totale ? `${recipe.tempo_totale} min` : '-'}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <div className="flex items-center justify-center gap-2">
                          
                          {/* Pulsante Modifica */}
                          <Link
                            href={`/admin/ricette/${recipe.id}`}
                            className="inline-flex items-center gap-1 bg-blue-50 text-blue-600 hover:bg-blue-100 px-3 py-2 rounded-lg font-semibold text-sm transition"
                            title="Modifica ricetta"
                          >
                            <FiEdit2 className="h-4 w-4" />
                            <span className="hidden sm:inline">Modifica</span>
                          </Link>

                          {/* Pulsante Elimina */}
                          {deleteConfirm === recipe.id ? (
                            <div className="flex gap-1">
                              <button
                                onClick={() => handleDelete(recipe.id)}
                                className="bg-red-100 text-red-600 hover:bg-red-200 px-2 py-1 rounded text-xs font-semibold transition"
                              >
                                Conferma
                              </button>
                              <button
                                onClick={() => setDeleteConfirm(null)}
                                className="bg-slate-100 text-slate-600 hover:bg-slate-200 px-2 py-1 rounded text-xs font-semibold transition"
                              >
                                Annulla
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => setDeleteConfirm(recipe.id)}
                              className="inline-flex items-center gap-1 bg-red-50 text-red-600 hover:bg-red-100 px-3 py-2 rounded-lg font-semibold text-sm transition"
                              title="Elimina ricetta"
                            >
                              <FiTrash2 className="h-4 w-4" />
                              <span className="hidden sm:inline">Elimina</span>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
