'use client';

import { useState, useEffect } from 'react';
import { Star } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

/**
 * Componente RatingSection
 * Mostra la media delle valutazioni e permette all'utente loggato di votare
 * Se non loggato, al click viene aperto il modal di login
 */
interface RatingSectionProps {
  recipeId: number;
}

export default function RatingSection({ recipeId }: RatingSectionProps) {
  // Context e state
  const { user, openLoginModal } = useAuth();
  const [averageRating, setAverageRating] = useState(0);
  const [totalVotes, setTotalVotes] = useState(0);
  const [userRating, setUserRating] = useState<number | null>(null);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  // Carica le valutazioni della ricetta
  useEffect(() => {
    const fetchRatings = async () => {
      try {
        const response = await fetch(`/api/recipes/${recipeId}/ratings`);
        if (response.ok) {
          const data = await response.json();
          setAverageRating(data.average || 0);
          setTotalVotes(data.count || 0);
          setUserRating(data.userRating || null);
        }
      } catch (error) {
        console.error('Errore nel caricamento delle valutazioni:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchRatings();
  }, [recipeId]);

  // Gestisce il click su una stella
  const handleRating = async (rating: number) => {
    // Se non loggato, apri il modal di login
    if (!user) {
      openLoginModal();
      return;
    }

    setIsSaving(true);

    try {
      const response = await fetch(`/api/recipes/${recipeId}/ratings`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          voto: rating,
          id_utente: user.id,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setUserRating(rating);
        setAverageRating(data.average);
        setTotalVotes(data.count);
      } else {
        alert('Errore nel salvataggio della valutazione');
      }
    } catch (error) {
      console.error('Errore nel salvataggio della valutazione:', error);
      alert('Errore nel salvataggio della valutazione');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="bg-white rounded-lg p-4 md:p-6 border border-slate-100">
      {/* Titolo */}
      <h3 className="text-xl md:text-2xl font-bold text-slate-900 mb-4">
        Valuta la ricetta
      </h3>

      {/* Sezione media valutazioni */}
      <div className="flex items-center gap-4 mb-6">
        {/* Numero medio */}
        <div className="text-4xl md:text-5xl font-bold text-slate-900">
          {averageRating.toFixed(2)}
        </div>

        {/* Stelle e numero voti */}
        <div>
          {/* Stelle della media */}
          <div className="flex gap-1 mb-2">
            {[1, 2, 3, 4, 5].map((star) => (
              <Star
                key={star}
                className={`w-5 h-5 ${
                  star <= Math.round(averageRating)
                    ? 'fill-[#d2332e] text-[#d2332e]'
                    : 'text-slate-300'
                }`}
              />
            ))}
          </div>

          {/* Numero voti */}
          <p className="text-sm text-slate-600">
            {totalVotes} {totalVotes === 1 ? 'voto' : 'voti'}
          </p>
        </div>
      </div>

      {/* Separatore */}
      <div className="border-t border-slate-200 my-6" />

      {/* Sezione per votare */}
      {isLoading ? (
        <p className="text-slate-600">Caricamento...</p>
      ) : (
        <div>
          <p className="text-sm text-slate-600 mb-3">
            {user
              ? 'Esprimi la tua valutazione:'
              : 'Accedi per votare questa ricetta'}
          </p>

          {/* Stelle cliccabili */}
          <div className="flex gap-2">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                onClick={() => handleRating(star)}
                onMouseEnter={() => setHoverRating(star)}
                onMouseLeave={() => setHoverRating(null)}
                disabled={isSaving || !user} // Disabilita se in fase di salvataggio o se non loggato
                className={`p-2 rounded-lg transition-colors ${
                  !user ? 'cursor-pointer' : 'hover:bg-slate-100'  
                } ${isSaving ? 'opacity-50 cursor-not-allowed' : ''}`}  
              >
                <Star
                  className={`w-6 h-6 md:w-8 md:h-8 transition-colors ${
                    // La stella è colorata se è minore o uguale alla valutazione hover (se presente) o alla valutazione dell'utente
                    star <=
                    (hoverRating !== null ? hoverRating : userRating || 0)
                      ? 'fill-[#d2332e] text-[#d2332e]'
                      : 'text-slate-300'
                  }`}
                />
              </button>
            ))}
          </div>

          {/* Messaggio di conferma */}
          {userRating && (
            <p className="text-sm text-green-600 mt-3">
              ✓ La tua valutazione di {userRating} {userRating === 1 ? 'stella' : 'stelle'} è stata salvata
            </p>
          )}
        </div>
      )}
    </div>
  );
}
