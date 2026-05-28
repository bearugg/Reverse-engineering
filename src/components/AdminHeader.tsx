'use client';

import Link from 'next/link';

interface AdminHeaderProps {
  activePage: 'ricette' | 'categorie' | 'strumenti' | 'raccolte' | 'statistiche';
}

/**
 * Header unificato per tutte le pagine admin
 * Mostra il titolo, il benvenuto e la barra di navigazione
 */
export default function AdminHeader({ activePage }: AdminHeaderProps) {
  return (
    <div className="bg-[#d2332e] text-white py-6 px-4 md:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-4">
          <h1 className="text-3xl font-bold">Admin Dashboard</h1>
          <p className="text-red-100 text-sm mt-1">Benvenuto, admin</p>
        </div>

        {/* Barra di navigazione */}
        <div className="flex gap-4 flex-wrap">
          <Link
            href="/admin/statistiche"
            className={`px-4 py-2 rounded-lg font-semibold text-sm transition ${
              activePage === 'statistiche'
                ? 'bg-white text-[#d2332e]'
                : 'bg-transparent border border-white/30 text-white hover:bg-white/10'
            }`}
          >
            Statistiche
          </Link>
          <Link
            href="/admin/ricette"
            className={`px-4 py-2 rounded-lg font-semibold text-sm transition ${
              activePage === 'ricette'
                ? 'bg-white text-[#d2332e]'
                : 'bg-transparent border border-white/30 text-white hover:bg-white/10'
            }`}
          >
            Ricette
          </Link>
          <Link
            href="/admin/categories"
            className={`px-4 py-2 rounded-lg font-semibold text-sm transition ${
              activePage === 'categorie'
                ? 'bg-white text-[#d2332e]'
                : 'bg-transparent border border-white/30 text-white hover:bg-white/10'
            }`}
          >
            Categorie
          </Link>
          <Link
            href="/admin/strumenti"
            className={`px-4 py-2 rounded-lg font-semibold text-sm transition ${
              activePage === 'strumenti'
                ? 'bg-white text-[#d2332e]'
                : 'bg-transparent border border-white/30 text-white hover:bg-white/10'
            }`}
          >
            Strumenti
          </Link>
          <Link
            href="/admin/raccolte"
            className={`px-4 py-2 rounded-lg font-semibold text-sm transition ${
              activePage === 'raccolte'
                ? 'bg-white text-[#d2332e]'
                : 'bg-transparent border border-white/30 text-white hover:bg-white/10'
            }`}
          >
            Raccolte
          </Link>
        </div>
      </div>
    </div>
  );
}
