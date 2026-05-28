'use client';
// Component per visualizzare una griglia di utensili con nome, descrizione, immagine e prezzo. 
// Include un pulsante "Acquista" che traccia l'acquisto tramite un endpoint API.
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';

export type ToolItem = {
  id: number;
  nome: string;
  descrizione?: string;
  immagine?: string;
  prezzo?: number;
};

interface ToolsGridProps {
  tools: ToolItem[];
}

export default function ToolsGrid({ tools }: ToolsGridProps) {
  // Ottieni l'utente autenticato per il tracking degli acquisti
  const { user } = useAuth();

  // Funzione per tracciare l'acquisto di un utensile (solo per utenti loggati)
  const handlePurchase = async (toolId: number) => {
    // Il tracciamento è valido solo per utenti loggati
    if (!user?.id) {
      return;
    }

    try {
      await fetch('/api/analytics/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'tool_purchase',
          id: toolId,
          userId: user.id,
        }),
      });
    } catch {
      // Ignora errori di tracking
    }
  };

  return (
    <section className="bg-white rounded-xl shadow-sm p-6">
      <h2 className="text-xl font-bold mb-4">
        <span className="text-slate-900">Gli utensili</span>
        <span className="text-[#d2332e] italic ml-1">di Benedetta</span>
      </h2>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {tools.map((tool) => {
          // Gestione dell'immagine: se è un URL completo, usalo direttamente; altrimenti, costruisci il percorso relativo
          const imgSrc = tool.immagine?.startsWith('http') ? tool.immagine : `/${tool.immagine}`;
          return (
            <div key={tool.id} className="flex flex-col items-center text-center p-4 border border-slate-200 rounded-lg hover:border-[#d2332e] transition">
              {tool.immagine && (
                <div className="relative w-20 h-20 mb-3 rounded-lg overflow-hidden bg-slate-100">
                  <img
                    src={imgSrc}
                    alt={tool.nome}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              <h3 className="font-semibold text-slate-900 text-sm">{tool.nome}</h3>
              {tool.descrizione && (
                <p className="text-xs text-slate-600 mt-1">{tool.descrizione}</p>
              )}
              {tool.prezzo && (
                <p className="text-sm font-bold text-[#d2332e] mt-2">€ {tool.prezzo.toFixed(2)}</p>
              )}
              <Link
                href="/shop"
                onClick={() => handlePurchase(tool.id)}
                className="mt-3 px-3 py-2 text-xs font-semibold bg-[#d2332e] text-white rounded-md hover:bg-[#b91f1a] transition inline-block"
              >
                Acquista
              </Link>
            </div>
          );
        })}
      </div>
    </section>
  );
}
