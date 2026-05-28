import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export const metadata = {
  title: 'Shop - Fatto in Casa da Benedetta',
  description: 'Lo shop sarà presto disponibile'
};

export default function ShopPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white flex flex-col items-center justify-center px-4 py-12">
      <div className="text-center max-w-2xl space-y-8">
        {/* Icona o emoji */}
        <div className="text-6xl md:text-8xl">🏪</div>

        {/* Titolo */}
        <h1 className="text-3xl md:text-5xl font-heading font-bold text-slate-900">
          Shop Prossimamente in Funzione
        </h1>

        {/* Descrizione */}
        <p className="text-lg md:text-xl text-slate-600 leading-relaxed">
          Stiamo preparando il nostro shop con i migliori prodotti e strumenti di Benedetta.
          <br />
          Torna presto per scoprire tutte le novità!
        </p>

        {/* Bottone di ritorno */}
        <Link
          href="/"
          className="inline-flex items-center gap-2 bg-[#d2332e] text-white px-6 md:px-8 py-3 md:py-4 rounded-lg md:rounded-full font-semibold hover:bg-[#b91f1a] transition text-base md:text-lg"
        >
          <ArrowLeft className="w-5 h-5" />
          Torna alla Home
        </Link>
      </div>
    </div>
  );
}
