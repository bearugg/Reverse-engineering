/**
 * Pagina Dettaglio Categoria
 * Mostra la descrizione della categoria e tutte le ricette che ne fanno parte
 */

'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import RecipeCard, { Recipe } from '@/components/RecipeCard';
import AnalyticsTracker from '@/components/AnalyticsTracker';

interface Categoria {
  id: number;
  nome: string;
  descrizione?: string;
}

export default function CategoriaPage() {
  // Ottieni l'ID della categoria dai parametri dell'URL
  const params = useParams();
  const id = params.id as string;
  
  const [categoria, setCategoria] = useState<Categoria | null>(null);
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(true);
  const categoriaId = Number(id);

  // Effettua il fetch dei dati della categoria e delle ricette associate quando l'ID cambia
  useEffect(() => {
    if (id) {
      fetchCategoriaData();
    }
  }, [id]);
// Funzione per caricare i dati della categoria e le ricette associate
  const fetchCategoriaData = async () => {
    setLoading(true);
    try {
      // Carica dati della categoria
      const categoriaRes = await fetch(`/api/categories/${id}`);
      const categoriaData = await categoriaRes.json();
      setCategoria(categoriaData);

      // Carica ricette della categoria
      const recipesRes = await fetch(`/api/categories/${id}/recipes`);
      const recipesData = await recipesRes.json();
      // Assicurati che recipesData sia un array prima di impostarlo nello stato
      setRecipes(Array.isArray(recipesData) ? recipesData : []);
      
    } catch (error) {
      console.error('Errore nel caricamento:', error);
      setRecipes([]);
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
// Se la categoria non esiste, mostra un messaggio di errore 
  if (!categoria?.nome) {
    return (
      <div className="min-h-screen bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-center">
            <h1 className="text-3xl font-bold text-slate-900 mb-4">
              Categoria non trovata
            </h1>
            <p className="text-slate-600 mb-6">
              La categoria che stai cercando non esiste.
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
// Altrimenti, mostra la categoria e le ricette associate
  return (
    <div className="min-h-screen bg-white">
      <AnalyticsTracker type="category" id={categoriaId} />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        
        {/* Breadcrumb */}
        <nav className="mb-6 text-sm text-slate-600">
          <Link href="/" className="hover:text-[#d2332e]">Home</Link>
          <span className="mx-2">/</span>
          <span className="text-slate-900 font-semibold">{categoria.nome}</span>
        </nav>

        {/* Header con titolo e descrizione */}
        <div className="mb-8 sm:mb-12">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-[#d2332e] mb-4 leading-tight">
            {categoria.nome}
          </h1>
          
          {categoria.descrizione && (
            <p className="text-lg sm:text-xl text-slate-700 max-w-4xl">
              {categoria.descrizione}
            </p>
          )}
          {/* Mostra il numero di ricette nella categoria */}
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
              Nessuna ricetta in questa categoria
            </h2>
            <p className="text-slate-600 mb-6">
              Al momento non ci sono ricette disponibili in questa categoria.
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
          {/* Mappa le ricette in card cliccabili che portano alla pagina della ricetta */}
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
