import { Star, MessageCircle } from 'lucide-react';

// Tipo per singola ricetta
export type Recipe = {
  id?: number;                // ID ricetta per navigazione al dettaglio
  title: string;
  time?: string;
  difficulty?: string;
  image: string;
  label?: string;
  category?: string;           // Es. "Contorno", "Primi piatti"
  author?: string;             // Es. "Benedetta Rossi", "Buon'idea"
  ingredients?: number;        // Numero ingredienti
  rating?: number;             // Valutazione es. 4.5
  comments?: number;           // Numero commenti
  // Campi per filtro
  id_categoria?: number;       // ID categoria per filtri
  ingredienti?: string[];      // Array di nomi ingredienti per filtri
  raccolte?: { id: number; nome: string }[]; // Array di raccolte per filtri
  autore?: string;             // Autore per filtri
};

/**
 * RecipeCard Component
 * 
 * Mostra una singola ricetta con:
 * - Foto con bottone play
 * - Categoria (in rosso)
 * - Titolo ricetta
 * - Autore
 * - Separatore
 * - Tempo, ingredienti, valutazione, commenti
 */
//Variabili che verranno utilizzate appartenenti all'oggetto recipe
export default function RecipeCard({
  title,
  time,
  difficulty,
  image,
  category,
  author,
  ingredients,
  rating,
  comments = 0
}: Recipe) {
  return (
    <article className="bg-white rounded-lg md:rounded-2xl border border-slate-100 overflow-hidden flex flex-col card-hover">
      {/* SEZIONE IMMAGINE CON PLAY BUTTON */}
      <div className="relative w-full h-28 md:h-40 overflow-hidden bg-slate-100">
        <img
          src={image}
          alt={title}
          className="absolute inset-0 w-full h-full object-cover"
          loading="lazy"  // Ottimizzazione caricamento immagini

          // Fallback in caso di errore nel caricamento dell'immagine
          onError={(e) => {
            (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=500&q=80';
          }}
        />

        {/* Bottone play (overlay) */}
        <div className="absolute inset-0 flex items-center justify-center bg-black/0 hover:bg-black/20 transition-colors">
          <button className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-white text-[#d2332e] flex items-center justify-center hover:bg-slate-100 transition-colors shadow-lg">
            <svg className="w-5 h-5 md:w-6 md:h-6 fill-current ml-0.5" viewBox="0 0 24 24">
              <path d="M5 3v18l15-9z" />
            </svg>
          </button>
        </div>

      </div>

      {/* SEZIONE CONTENUTO */}
      <div className="p-3 md:p-4 flex flex-col gap-2 flex-1">
        {/* Categoria in rosso */}
        {category && (
          <p className="text-xs md:text-sm font-semibold text-[#d2332e] uppercase tracking-wider">
            {category}
          </p>
        )}

        {/* Titolo ricetta */}
        <h3 className="font-bold text-slate-900 line-clamp-2 text-sm md:text-base">
          {title}
        </h3>

        {/* Autore */}
        {author && (
          <p className="text-xs md:text-sm text-slate-600 font-medium">
            {author}
          </p>
        )}

        {/* SEPARATORE - LINEA */}
        <div className="my-2 border-t border-slate-200" />

        {/* METADATI: tempo e ingredienti | valutazione e commenti */}
        <div className="flex items-center justify-between text-xs md:text-sm">
          {/* A sinistra: tempo e ingredienti */}
          <div className="text-slate-600">
            {time && ingredients && (
              <p>
                {time}, {ingredients} ingredienti
              </p>
            )}
          </div>

          {/* A destra: valutazione e commenti */}
          <div className="flex items-center gap-3">
            {/* Valutazione con stella */}
            <span className="flex items-center gap-1">
              <Star className="w-3.5 h-3.5 fill-[#d2332e] text-[#d2332e]" />
              <span className="text-slate-900 font-medium">
                {rating ? rating.toFixed(2) : '0'}
              </span>
            </span>

            {/* Numero commenti */}
            <span className="flex items-center gap-1">
              <MessageCircle className="w-3.5 h-3.5 text-slate-400" />
              <span className="text-slate-600">{comments}</span>
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}
