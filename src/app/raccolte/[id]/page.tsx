/**
 * Pagina Dettaglio Raccolta
 * Mostra la descrizione della raccolta e tutte le ricette che ne fanno parte
 */

'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import RecipeCard, { Recipe } from '@/components/RecipeCard';
import AnalyticsTracker from '@/components/AnalyticsTracker';

interface Raccolta {
  id: number;
  nome: string;
  descrizione?: string;
  id_raccolta_padre: number | null;
}

export default function RaccoltaPage() {
  // Ottieni l'ID della raccolta dai parametri dell'URL
  const params = useParams();
  const id = params.id as string;
  
  const [raccolta, setRaccolta] = useState<Raccolta | null>(null);
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(true);
  const raccoltaId = Number(id);

  useEffect(() => {
    if (id) {
      fetchRaccoltaData();
    }
  }, [id]);

  const fetchRaccoltaData = async () => {
    setLoading(true);
    try {
      // Carica dati della raccolta
      const raccoltaRes = await fetch(`/api/raccolte/${id}`);
      const raccoltaData = await raccoltaRes.json();
      setRaccolta(raccoltaData);

      // Carica ricette della raccolta
      const recipesRes = await fetch(`/api/raccolte/${id}/recipes`);
      const recipesData = await recipesRes.json();
      setRecipes(recipesData);
    } catch (error) {
      console.error('Errore nel caricamento:', error);
    } finally {
      setLoading(false);
    }
  };
// Se la pagina è in fase di caricamento, mostra un placeholder
  if (loading) {
    return (
      <div className="min-h-screen bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="animate-pulse">
            <div className="h-12 bg-slate-200 rounded w-64 mb-4"></div>
            <div className="h-6 bg-slate-200 rounded w-full mb-8"></div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="space-y-4">
                  <div className="h-40 bg-slate-200 rounded-lg"></div>
                  <div className="h-4 bg-slate-200 rounded w-3/4"></div>
                  <div className="h-4 bg-slate-200 rounded w-1/2"></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }
// Se la raccolta non esiste, mostra un messaggio di errore con link per tornare alla home
  if (!raccolta?.nome) {
    return (
      <div className="min-h-screen bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-center">
            <h1 className="text-3xl font-bold text-slate-900 mb-4">
              Raccolta non trovata
            </h1>
            <p className="text-slate-600 mb-6">
              La raccolta che stai cercando non esiste.
            </p>
            <Link 
              href="/"
              className="inline-block bg-[#d2332e] text-white px-6 py-3 rounded-lg font-semibold hover:bg-[#b82a26] transition"
            >
              Torna alla Home
            </Link>
          </div>
        </div>
      </div>
    );
  }
// Renderizza la pagina della raccolta con header, descrizione e griglia di ricette
  return (
    <div className="min-h-screen bg-white">
      <AnalyticsTracker type="collection" id={raccoltaId} />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        
        {/* Breadcrumb */}
        <nav className="mb-6 text-sm text-slate-600">
          <Link href="/" className="hover:text-[#d2332e]">Home</Link>
          <span className="mx-2">/</span>
          <Link href="/raccolte" className="hover:text-[#d2332e]">Raccolte</Link>
          <span className="mx-2">/</span>
          <span className="text-slate-900 font-semibold">{raccolta.nome}</span>
        </nav>

        {/* Header con titolo e descrizione */}
        <div className="mb-8 sm:mb-12">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-[#d2332e] mb-4 leading-tight">
            {raccolta.nome}
          </h1>
          
          {raccolta.descrizione && (
            <p className="text-lg sm:text-xl text-slate-700 max-w-4xl">
              {raccolta.descrizione}
            </p>
          )}

          <div className="mt-6 text-slate-600">
            <span className="font-semibold">{recipes.length}</span> {recipes.length === 1 ? 'ricetta' : 'ricette'}
          </div>
        </div>

        {/* Griglia ricette */}
        {recipes.length === 0 ? (
          <div className="text-center py-16 bg-slate-50 rounded-lg">
            <div className="mb-6">
              <svg 
                className="mx-auto h-24 w-24 text-slate-300" 
                fill="none" 
                viewBox="0 0 24 24" 
                stroke="currentColor"
              >
                <path 
                  strokeLinecap="round" 
                  strokeLinejoin="round" 
                  strokeWidth={1.5}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" 
                />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-slate-900 mb-2">
              Nessuna ricetta in questa raccolta
            </h2>
            <p className="text-slate-600 mb-6">
              Al momento non ci sono ricette disponibili in questa raccolta.
            </p>
            <Link 
              href="/"
              className="inline-block bg-[#d2332e] text-white px-6 py-3 rounded-lg font-semibold hover:bg-[#b82a26] transition"
            >
              Scopri altre ricette
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6 lg:gap-6">
            {recipes.map((recipe) => (
              <Link 
                key={recipe.id} 
                href={`/ricette/${recipe.id}`}
                className="block"
              >
                <RecipeCard {...recipe} />
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
