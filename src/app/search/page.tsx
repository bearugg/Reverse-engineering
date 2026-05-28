/**
 * Pagina di Ricerca Ricette
 * 
 * Mostra i risultati della ricerca in una griglia identica 
 * al sito Fatto in Casa da Benedetta
 * 
 * Features:
 * - Mostra numero risultati (es. "130 risultati per 'BRUSCHETTE'")
 * - Griglia responsive di ricette
 * - Layout identico all'originale
 */

'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import RecipeCard, { Recipe } from '@/components/RecipeCard';
import Link from 'next/link';
import FiltersSidebar from '@/components/FiltersSidebar';

interface SearchResults {
  results: Recipe[];
  count: number;
  query: string;
}


function SearchContent() {
  const searchParams = useSearchParams();
  const query = searchParams.get('q') || '';
  const [searchResults, setSearchResults] = useState<SearchResults>({
    results: [],
    count: 0,
    query: ''
  });
  const [allResults, setAllResults] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(true);
  const [isFiltersSidebarOpen, setIsFiltersSidebarOpen] = useState(false);
  const [sidebarInitialSection, setSidebarInitialSection] = useState<string | undefined>();
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;
  
  // Filtri selezionati
  const [selectedFilters, setSelectedFilters] = useState({
    categorie: [] as number[],
    ingredienti: [] as string[],
    raccolte: [] as number[],
    autori: [] as string[]
  });

  const activeFiltersCount =
    selectedFilters.categorie.length +
    selectedFilters.ingredienti.length +
    selectedFilters.raccolte.length +
    selectedFilters.autori.length;

  useEffect(() => {
    if (query) {
      fetchSearchResults(query);
    } else {
      setLoading(false);
    }
  }, [query]);

  // Quando cambiano i filtri, applica il filtro ai risultati
  useEffect(() => {
    if (allResults.length > 0) {
      applyFilters();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedFilters, allResults]);

  const fetchSearchResults = async (searchQuery: string) => {
    setLoading(true);
    try {
      const response = await fetch(`/api/search?q=${encodeURIComponent(searchQuery)}`);
      const data = await response.json();
      
      setAllResults(data.results);
      setSearchResults(data);
      setCurrentPage(1);
    } catch (error) {
      console.error('Errore nella ricerca:', error);
      setSearchResults({ results: [], count: 0, query: searchQuery });
      setAllResults([]);
      setCurrentPage(1);
    } finally {
      setLoading(false);
    }
  };

  // Applica i filtri selezionati ai risultati
  const applyFilters = () => {
    let filtered = allResults;

    // Filtro per categorie
    if (selectedFilters.categorie.length > 0) {
      filtered = filtered.filter(recipe =>
        selectedFilters.categorie.includes(recipe.id_categoria || 0)
      );
    }

    // Filtro per ingredienti
    if (selectedFilters.ingredienti.length > 0) {
      filtered = filtered.filter(recipe => {
        const recipeIngredients = recipe.ingredienti || [];
        return selectedFilters.ingredienti.some(ingrediente =>
          recipeIngredients.some(ri => 
            ri.toLowerCase().includes(ingrediente.toLowerCase()) ||
            ingrediente.toLowerCase().includes(ri.toLowerCase())
          )
        );
      });
    }

    // Filtro per raccolte
    if (selectedFilters.raccolte.length > 0) {
      filtered = filtered.filter(recipe => {
        const recipeRaccolte = recipe.raccolte || [];
        return selectedFilters.raccolte.some(raccoltaId =>
          recipeRaccolte.some(rr => rr.id === raccoltaId)
        );
      });
    }

    // Filtro per autori
    if (selectedFilters.autori.length > 0) {
      filtered = filtered.filter(recipe =>
        selectedFilters.autori.includes(recipe.autore || '')
      );
    }

    setSearchResults({
      results: filtered,
      count: filtered.length,
      query: query
    });
    setCurrentPage(1);
  };

  const totalPages = Math.ceil(searchResults.count / pageSize);
  const pagedResults = searchResults.results.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  // Se non c'è query, mostra una schermata di benvenuto con invito a cercare
  if (!query) {
    return (
      <div className="min-h-screen bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-center">
            <h1 className="text-3xl font-bold text-slate-900 mb-4">
              Cerca le tue ricette preferite
            </h1>
            <p className="text-slate-600">
              Inserisci un termine di ricerca per trovare ricette, ingredienti, categorie o raccolte
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Se è in caricamento, mostra uno skeleton identico alla griglia dei risultati di 8 elementi
  if (loading) {
    return (
      <div className="min-h-screen bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="animate-pulse">
            <div className="h-8 bg-slate-200 rounded w-64 mb-8"></div>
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

  return (
    <div className="min-h-screen bg-white">
      {/* Filters Sidebar */}
      <FiltersSidebar 
        isOpen={isFiltersSidebarOpen} 
        onClose={() => setIsFiltersSidebarOpen(false)}
        //Sezioni espanse inizialmente aperte (es. se clicco su "Ingredienti", si apre con la sezione Ingredienti espansa)
        initialExpandedSection={sidebarInitialSection}
        onFiltersChange={(filters) => setSelectedFilters(filters)}
      />

      {/* Container principale */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 lg:py-12">
        
        {/* Header con contatore risultati - GRANDE E ROSSO CENTRATO */}
        <div className="mb-8 sm:mb-10 text-center">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-[#d2332e] mb-6 leading-tight">
            {searchResults.count} {searchResults.count === 1 ? 'risultato' : 'risultati'} per &quot;{query.toUpperCase()}&quot;
          </h1>
          
          {/* Mostra filtri attivi */}
          {activeFiltersCount > 0 && (
            <div className="mt-4 text-sm text-slate-600">
              Filtri attivi: {activeFiltersCount}
            </div>
          )}
        </div>

        {/* Filtri */}
        {searchResults.count > 0 && (
          <div className="mb-8 sm:mb-12 border-b border-slate-200 pb-6">
            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
              {/* Filtra per - solo testo */}
              <span className="text-sm sm:text-base text-slate-600 font-medium">
                Filtra per
              </span>

              {/* Portate */}
              {/* La sezione portate è sempre visibile all'interno della sidebar */}
              <button 
                onClick={() => setIsFiltersSidebarOpen(true)}
                className="px-4 sm:px-5 py-2 text-sm sm:text-base text-slate-700 hover:text-slate-900 font-medium hover:bg-slate-50 rounded-full transition border border-slate-300"
              >
                Portate
              </button>

              {/* Ingredienti */}
              <button 
                onClick={() => {
                  setSidebarInitialSection('Ingredienti');
                  setIsFiltersSidebarOpen(true);
                }}
                className="px-4 sm:px-5 py-2 text-sm sm:text-base text-slate-700 hover:text-slate-900 font-medium hover:bg-slate-50 rounded-full transition border border-slate-300"
              >
                Ingredienti
              </button>

              {/* Ricette senza */}
              <button 
                onClick={() => {
                  setSidebarInitialSection('Ricette senza');
                  setIsFiltersSidebarOpen(true);
                }}
                className="px-4 sm:px-5 py-2 text-sm sm:text-base text-slate-700 hover:text-slate-900 font-medium hover:bg-slate-50 rounded-full transition border border-slate-300"
              >
                Ricette senza
              </button>

              {/* Tutti i filtri - con icona */}
              <button 
                onClick={() => setIsFiltersSidebarOpen(true)}
                className="flex items-center gap-2 px-5 sm:px-6 py-2 text-sm sm:text-base text-white bg-[#d2332e] hover:bg-[#b82a26] font-semibold rounded-full transition">
                <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
                </svg>
                <span>Tutti i filtri</span>
              </button>
            </div>
          </div>
        )}

        {/* Risultati */}
        {searchResults.count === 0 ? (
          <div className="text-center py-16">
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
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" 
                />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-slate-900 mb-2">
              Nessun risultato trovato
            </h2>
            <p className="text-slate-600 mb-6">
              Prova con termini di ricerca diversi o più generici
            </p>
            <Link 
              href="/"
              className="inline-block bg-[#d2332e] text-white px-6 py-3 rounded-lg font-semibold hover:bg-[#b82a26] transition"
            >
              Torna alla Home
            </Link>
          </div>
        ) : (
          <>
            {/* Griglia Ricette - LAYOUT IDENTICO all'originale */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6 lg:gap-6">
              {pagedResults.map((recipe, index) => {
                const recipeId = Number(recipe.id);
                const href = Number.isFinite(recipeId) ? `/ricette/${recipeId}` : '#';
                const key = Number.isFinite(recipeId) ? recipeId : index;

                return (
                  <Link 
                    key={key}
                    href={href}
                    className="block"
                  >
                    <RecipeCard {...recipe} />
                  </Link>
                );
              })}
            </div>

            {/* Paginazione */}
            {totalPages > 1 && (
              <div className="mt-12 flex justify-center items-center gap-2">
                {/* Pulsanti di paginazione con evidenziazione della pagina attiva e disabilitazione dei pulsanti "Precedente" e "Successivo" quando si è rispettivamente alla prima o all'ultima pagina */}
                <button
                  onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
                  disabled={currentPage === 1}
                  className="px-4 py-2 border border-slate-300 rounded-lg hover:bg-slate-50 transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Precedente
                </button>

                {/* Pulsanti numerici con evidenziazione della pagina attiva */}
                <div className="flex items-center gap-1">
                  {/* Genera un pulsante per ogni pagina, evidenziando la pagina attiva */}
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                    <button
                      key={page}
                      onClick={() => setCurrentPage(page)}
                      className={`px-4 py-2 border rounded-lg transition ${
                        page === currentPage
                          ? 'bg-[#d2332e] text-white border-[#d2332e]'
                          : 'border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      {page}
                    </button>
                  ))}
                </div>

                {/* Pulsante "Successivo" disabilitato se siamo all'ultima pagina */}
                <button
                  onClick={() => setCurrentPage((page) => Math.min(totalPages, page + 1))}
                  disabled={currentPage === totalPages}
                  className="px-4 py-2 border border-slate-300 rounded-lg hover:bg-slate-50 transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Successivo
                </button>
              </div>
            )}
          </>
        )}

        {/* Suggerimenti di ricerca (se nessun risultato) */}
        {searchResults.count === 0 && (
          <div className="mt-12 bg-slate-50 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-slate-900 mb-4">
              Suggerimenti per la ricerca:
            </h3>
            <ul className="space-y-2 text-slate-600">
              <li className="flex items-start gap-2">
                <span className="text-[#d2332e] mt-1">•</span>
                <span>Controlla l&apos;ortografia dei termini di ricerca</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-[#d2332e] mt-1">•</span>
                <span>Prova con parole chiave diverse o più generiche</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-[#d2332e] mt-1">•</span>
                <span>Cerca per categoria (es. &quot;Primi&quot;, &quot;Dolci&quot;)</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-[#d2332e] mt-1">•</span>
                <span>Cerca per ingrediente (es. &quot;Pomodoro&quot;, &quot;Mozzarella&quot;)</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-[#d2332e] mt-1">•</span>
                <span>Cerca per occasione (es. &quot;Natale&quot;, &quot;Pasqua&quot;)</span>
              </li>
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}

// Necessario per il rendering di react sul client (e per usare useState, useEffect, ecc.)
export default function SearchPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="animate-pulse">
            <div className="h-8 bg-slate-200 rounded w-64 mb-8"></div>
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
    }>
      <SearchContent />
    </Suspense>
  );
}
