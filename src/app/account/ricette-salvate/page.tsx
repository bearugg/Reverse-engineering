"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import RecipeCard, { Recipe } from "@/components/RecipeCard";

type SavedRecipe = {
  id: number;
  titolo: string;
  descrizione?: string;
  immagine?: string;
  difficolta?: string;
  porzioni?: number;
  tempo_preparazione?: number;
  tempo_cottura?: number;
  tempo_riposo?: number;
  categoria?: string;
  autore?: string;
  data_salvataggio: string;
  numero_ingredienti?: number;
  rating?: number | null;
  commenti?: number | null;
};

const tabItems = [
  { label: "Ricette salvate", href: "/account/ricette-salvate" },
  { label: "Taccuino", href: "/account/taccuino" },
  { label: "Account", href: "/account" },
  { label: "Cambia password", href: "/account/cambia-password" },
  { label: "Elimina account", href: "/account/elimina" }
];

export default function RicetteSalvatePage() {
  const { user } = useAuth();
  const [ricette, setRicette] = useState<SavedRecipe[]>([]);
  const [loading, setLoading] = useState(true);

  // Effettua il fetch delle ricette salvate quando l'ID utente è disponibile
  useEffect(() => {
    if (!user?.id) return;
    fetchSavedRecipes();
  }, [user?.id]);

  // Funzione per recuperare le ricette salvate dell'utente
  const fetchSavedRecipes = async () => {
    if (!user?.id) return;
    try {
      setLoading(true);
      const res = await fetch(`/api/ricette-salvate?userId=${user.id}`, {
        cache: "no-store"
      });
      if (res.ok) {
        const data = await res.json();
        setRicette(data);
      }
      // Gestione errori semplificata: in caso di errore, mantieni l'array vuoto
    } catch (err) {
      console.error("Errore:", err);
    } finally {
      setLoading(false);
    }
  };

  // Funzione per normalizzare l'URL dell'immagine
  const normalizeImage = (img?: string) => {
    const fallback = "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=800&q=80";
  // Se l'immagine è mancante o vuota, usa il fallback 
    if (!img || img.trim() === "") return fallback;
    const trimmed = img.trim().replace(/\\/g, "/");
  // Se l'URL è un data URI, restituiscilo così com'è (utile per immagini salvate come base64)
    if (trimmed.startsWith("data:")) return trimmed;
    const cleaned = trimmed.replace(/^public\//, "");
  // Se l'URL è già completo, restituiscilo così com'è
    if (cleaned.startsWith("http")) return cleaned;
    return cleaned.startsWith("/") ? cleaned : `/${cleaned}`;
  };

  // Funzione per formattare il tempo totale in un formato leggibile
  const formatTime = (mins?: number) => {
    if (!mins || mins <= 0) return "0 min";
    const hours = Math.floor(mins / 60);
    const rem = mins % 60;
    if (hours === 0) return `${rem} min`;
    if (rem === 0) return `${hours} h`;
    return `${hours} h ${rem} min`;
  };
// Funzione per mappare una ricetta salvata al formato richiesto da RecipeCard
  const mapSavedRecipeToCard = (ricetta: SavedRecipe): Recipe => {
    const totalTime =
      (ricetta.tempo_preparazione ?? 0) +
      (ricetta.tempo_cottura ?? 0) +
      (ricetta.tempo_riposo ?? 0);

    return {
      id: ricetta.id,
      title: ricetta.titolo,
      time: totalTime > 0 ? formatTime(totalTime) : undefined,
      difficulty: ricetta.difficolta || "Facile",
      image: normalizeImage(ricetta.immagine),
      category: ricetta.categoria,
      author: ricetta.autore,
      ingredients: ricetta.numero_ingredienti ?? 0,
      rating: ricetta.rating ? Number(ricetta.rating) : 0,
      comments: ricetta.commenti ?? 0
    };
  };

  // Se l'utente non è loggato, mostra un messaggio di invito al login
  if (!user?.id) {
    return (
      <div className="min-h-screen bg-white -mx-3 md:-mx-6 lg:-mx-8 px-3 md:px-6 lg:px-8">
        <div className="px-4 md:px-8 py-6 md:py-8 border-b border-slate-200">
          <h1 className="text-4xl md:text-5xl font-bold text-[#d2332e]">Le tue ricette</h1>
          <div className="mt-6 flex flex-wrap gap-6 text-base md:text-lg font-semibold text-slate-900">
            {tabItems.map((tab) => {
              const isActive = tab.href === "/account/ricette-salvate";
              return (
                <Link
                  key={tab.href}
                  href={tab.href}
                  className={`pb-2 transition ${
                    isActive
                      ? "text-[#d2332e] border-b-3 border-[#d2332e]"
                      : "text-slate-900 hover:text-[#d2332e]"
                  }`}
                >
                  {tab.label}
                </Link>
              );
            })}
          </div>
        </div>
        <div className="px-4 md:px-8 py-8 text-center">
          <p className="text-xl text-slate-600">Accedi per visualizzare le tue ricette salvate</p>
        </div>
      </div>
    );
  }
// Altrimenti, mostra le ricette salvate
  return (
    <div className="min-h-screen bg-white -mx-3 md:-mx-6 lg:-mx-8 px-3 md:px-6 lg:px-8">
      {/* Header con titolo e tabs */}
      <div className="px-4 md:px-8 py-6 md:py-8 border-b border-slate-200">
        <h1 className="text-4xl md:text-5xl font-bold text-[#d2332e]">Le tue ricette</h1>

        {/* Tabs */}
        <div className="mt-6 flex flex-wrap gap-6 text-base md:text-lg font-semibold text-slate-900">
          {tabItems.map((tab) => {
            const isActive = tab.href === "/account/ricette-salvate";
            return (
              <Link
                key={tab.href}
                href={tab.href}
                className={`pb-2 transition ${
                  isActive
                    ? "text-[#d2332e] border-b-3 border-[#d2332e]"
                    : "text-slate-900 hover:text-[#d2332e]"
                }`}
              >
                {tab.label}
              </Link>
            );
          })}
        </div>
      </div>

      {/* Contenuto */}
      <div className="px-4 md:px-8 py-8 md:py-10">
        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-slate-300 border-t-[#d2332e] mb-4"></div>
            <p className="text-slate-600">Caricamento...</p>
          </div>
        ) : ricette.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-xl text-slate-600">Non hai ancora salvato ricette</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {ricette.map((ricetta) => {
              const recipeCard = mapSavedRecipeToCard(ricetta);

              return (
                <Link
                  key={ricetta.id}
                  href={`/ricette/${ricetta.id}`}
                  className="hover:-translate-y-0.5 transition-transform"
                >
                  <RecipeCard {...recipeCard} />
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
