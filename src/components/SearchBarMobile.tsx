/**
 * SearchBar Mobile Component
 * 
 * Barra di ricerca per dispositivi mobile che si apre come overlay
 */

'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

interface SearchBarMobileProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function SearchBarMobile({ isOpen, onClose }: SearchBarMobileProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const router = useRouter();

  const handleSearch = (e: React.FormEvent) => {
    // Previene il comportamento di default del form
    e.preventDefault();

    // Se la query non è vuota, naviga alla pagina di ricerca e chiudi la barra
    if (searchQuery.trim()) {
      // Naviga alla pagina di ricerca con la query come parametro
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Overlay scuro */}
      <div 
        className="fixed inset-0 bg-black/50 z-50 animate-fadeIn"
        onClick={onClose}
      />
      
      {/* Pannello di ricerca */}
      <div className="fixed top-0 left-0 right-0 bg-white z-50 shadow-lg animate-slideDown">
        <div className="p-4">
          <div className="flex items-center gap-3 mb-4">
            {/*Bottone per chiudere la barra di ricerca*/}
            <button
              onClick={onClose}
              className="p-2 hover:bg-slate-100 rounded-lg transition"
              aria-label="Chiudi ricerca"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
            <h2 className="text-lg font-semibold">Cerca ricette</h2>
          </div>

          {/* Form di ricerca */}
          <form onSubmit={handleSearch} className="relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cosa vuoi cucinare?"
              className="w-full px-4 py-3 pr-12 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#d2332e] focus:border-transparent text-base"
              autoFocus
            />
            <button
              type="submit"
              className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-slate-500 hover:text-[#d2332e] transition"
              aria-label="Cerca"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <circle cx="11" cy="11" r="6" />
                <path d="m16 16 4 4" />
              </svg>
            </button>
          </form>

          {/* Suggerimenti di ricerca */}
          <div className="mt-4">
            <p className="text-xs text-slate-500 mb-2">Suggerimenti</p>
            <div className="flex flex-wrap gap-2">
              {['Bruschette', 'Pasta', 'Dolci', 'Natale', 'Veloce'].map((suggestion) => (
                <button
                  key={suggestion}
                  onClick={() => {
                    setSearchQuery(suggestion);
                    router.push(`/search?q=${encodeURIComponent(suggestion)}`);
                    onClose();
                  }}
                  className="px-3 py-1.5 bg-slate-100 text-slate-700 rounded-full text-sm hover:bg-slate-200 transition"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
