'use client';

import { useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';

// Tipo per il tipo di elemento da tracciare (ricetta, categoria o collezione di ricette o strumenti)
type TrackerType = 'recipe' | 'category' | 'collection';

// Componente per tracciare visualizzazioni di ricette, categorie o collezioni
interface AnalyticsTrackerProps {
  type: TrackerType;
  id: number;
}

export default function AnalyticsTracker({ type, id }: AnalyticsTrackerProps) {
  
  // Ottieni l'utente autenticato dal contesto AuthContext
  const { user } = useAuth();

  useEffect(() => {
    if (!id || Number.isNaN(id)) return;

    // Mappa il tipo al nome dell'evento da inviare al backend (per es. "recipe_view", "category_view", "collection_view")
    const eventType = `${type}_view` as const;

    fetch('/api/analytics/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: eventType,
        id,
        userId: user?.id ?? null,
      }),
    }).catch(() => {
      // Silenzia errori di tracking
    });
  }, [id, type, user?.id]);

  return null;
}
