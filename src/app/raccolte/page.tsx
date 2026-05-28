/**
 * Pagina Lista Raccolte
 * Mostra tutte le raccolte disponibili
 */

'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

interface Raccolta {
  id: number;
  nome: string;
  descrizione?: string;
  id_raccolta_padre: number | null;
}

export default function RaccoltePage() {
  const [raccolte, setRaccolte] = useState<Raccolta[]>([]);
  const [loading, setLoading] = useState(true);

  // Carica tutte le raccolte al montaggio del componente
  useEffect(() => {
    fetchRaccolte();
  }, []);

  const fetchRaccolte = async () => {
    try {
      const response = await fetch('/api/raccolte');
      const data = await response.json();
      setRaccolte(data);
    } catch (error) {
      console.error('Errore nel caricamento raccolte:', error);
    } finally {
      setLoading(false);
    }
  };

  // Ottieni raccolte principali (quelle senza padre)
  const raccoltePrincipali = raccolte.filter(r => r.id_raccolta_padre === null);

  // Ottieni sottoraccolte per una raccolta principale
  const getSottoraccolte = (idPadre: number) => {
    return raccolte.filter(r => r.id_raccolta_padre === idPadre);
  };
// Se la pagina è in fase di caricamento, mostra un placeholder
  if (loading) {
    return (
      <div className="min-h-screen bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="animate-pulse">
            <div className="h-12 bg-slate-200 rounded w-64 mb-8"></div>
            <div className="space-y-6">
              {/* Simula 5 raccolte principali con 4 sottoraccolte ciascuna */}
              {[...Array(5)].map((_, i) => (
                <div key={i}>
                  <div className="h-8 bg-slate-200 rounded w-48 mb-4"></div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {[...Array(4)].map((_, j) => (
                      <div key={j} className="h-32 bg-slate-200 rounded-lg"></div>
                    ))}
                  </div>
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
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl sm:text-5xl font-bold text-[#d2332e] mb-4">
            Raccolte
          </h1>
          <p className="text-lg text-slate-700">
            Esplora le nostre raccolte tematiche di ricette
          </p>
        </div>

        {/* Raccolte principali e sottoraccolte */}
        <div className="space-y-12">
          {raccoltePrincipali.map((raccoltaPrincipale) => {
            const sottoraccolte = getSottoraccolte(raccoltaPrincipale.id);
            
            // Se non ci sono sottoraccolte, mostra la raccolta principale come link diretto
            if (sottoraccolte.length === 0) {
              return (
                <div key={raccoltaPrincipale.id}>
                  <Link
                    href={`/raccolte/${raccoltaPrincipale.id}`}
                    className="block bg-white rounded-lg shadow-md hover:shadow-lg transition p-6"
                  >
                    <h2 className="text-2xl font-bold text-slate-900 mb-2">
                      {raccoltaPrincipale.nome}
                    </h2>
                    {raccoltaPrincipale.descrizione && (
                      <p className="text-slate-600">
                        {raccoltaPrincipale.descrizione}
                      </p>
                    )}
                  </Link>
                </div>
              );
            }

            // Se ci sono sottoraccolte, mostra il gruppo
            return (
              <div key={raccoltaPrincipale.id}>
                <h2 className="text-2xl font-bold text-slate-900 mb-4">
                  {raccoltaPrincipale.nome}
                </h2>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {sottoraccolte.map((sottoraccolta) => (
                    <Link
                      key={sottoraccolta.id}
                      href={`/raccolte/${sottoraccolta.id}`}
                      className="block bg-white rounded-lg shadow-md hover:shadow-lg transition p-6"
                    >
                      <h3 className="text-lg font-bold text-slate-900 mb-2">
                        {sottoraccolta.nome}
                      </h3>
                      {sottoraccolta.descrizione && (
                        <p className="text-sm text-slate-600 line-clamp-2">
                          {sottoraccolta.descrizione}
                        </p>
                      )}
                    </Link>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {/* Se non ci sono raccolte */}
        {raccoltePrincipali.length === 0 && (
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
                  d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" 
                />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-slate-900 mb-2">
              Nessuna raccolta disponibile
            </h2>
            <p className="text-slate-600 mb-6">
              Al momento non ci sono raccolte disponibili.
            </p>
            <Link 
              href="/"
              className="inline-block bg-[#d2332e] text-white px-6 py-3 rounded-lg font-semibold hover:bg-[#b82a26] transition"
            >
              Torna alla Home
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
